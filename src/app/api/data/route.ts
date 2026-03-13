import { NextRequest, NextResponse } from "next/server";

const ELEXON_BASE = "https://data.elexon.co.uk/bmrs/api/v1/datasets";

interface FuelHHRecord {
  dataset: string;
  publishTime: string;
  startTime: string;
  settlementDate: string;
  settlementPeriod: number;
  fuelType: string;
  generation: number;
}

interface WindForRecord {
  dataset: string;
  publishTime: string;
  startTime: string;
  generation: number;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const startTime = searchParams.get("startTime");
  const endTime = searchParams.get("endTime");
  const horizonHours = parseFloat(searchParams.get("horizonHours") || "4");

  if (!startTime || !endTime) {
    return NextResponse.json(
      { error: "startTime and endTime are required" },
      { status: 400 }
    );
  }

  try {
    // Fetch actual generation data (FUELHH - filter for WIND)
    // publishTime is ~30min after startTime, so add buffer
    const actualsEndBuffer = new Date(endTime);
    actualsEndBuffer.setMinutes(actualsEndBuffer.getMinutes() + 60);
    const actualsUrl = `${ELEXON_BASE}/FUELHH/stream?publishDateTimeFrom=${startTime}&publishDateTimeTo=${actualsEndBuffer.toISOString()}`;
    const actualsRes = await fetch(actualsUrl);
    if (!actualsRes.ok) {
      throw new Error(`FUELHH API error: ${actualsRes.status}`);
    }
    const actualsRaw: FuelHHRecord[] = await actualsRes.json();
    const rangeStartMs = new Date(startTime).getTime();
    const rangeEndMs = new Date(endTime).getTime();
    const actuals = actualsRaw
      .filter((r) => {
        if (r.fuelType !== "WIND") return false;
        const t = new Date(r.startTime).getTime();
        return t >= rangeStartMs && t <= rangeEndMs;
      })
      .map((r) => ({
        startTime: r.startTime,
        generation: r.generation,
      }));

    // Fetch forecast data (WINDFOR)
    // We need forecasts that were published before (targetTime - horizonHours)
    // So fetch forecasts published in a wider window
    const forecastStart = new Date(startTime);
    forecastStart.setDate(forecastStart.getDate() - 3); // Look back 3 days for forecasts
    const forecastsUrl = `${ELEXON_BASE}/WINDFOR/stream?publishDateTimeFrom=${forecastStart.toISOString()}&publishDateTimeTo=${endTime}`;
    const forecastsRes = await fetch(forecastsUrl);
    if (!forecastsRes.ok) {
      throw new Error(`WINDFOR API error: ${forecastsRes.status}`);
    }
    const forecastsRaw: WindForRecord[] = await forecastsRes.json();

    // For each target time, find the latest forecast created at least horizonHours before
    const forecastMap = new Map<string, { publishTime: string; generation: number }>();

    const rangeStart = new Date(startTime).getTime();
    const rangeEnd = new Date(endTime).getTime();

    for (const f of forecastsRaw) {
      const targetTime = new Date(f.startTime).getTime();
      const publishTime = new Date(f.publishTime).getTime();
      const horizonMs = horizonHours * 60 * 60 * 1000;

      // Only include forecasts whose target time falls within our range
      if (targetTime < rangeStart || targetTime > rangeEnd) continue;

      // Only consider forecasts with horizon between 0 and 48 hours
      const actualHorizon = targetTime - publishTime;
      if (actualHorizon < 0 || actualHorizon > 48 * 60 * 60 * 1000) continue;

      // Forecast must be created at least horizonHours before target time
      if (publishTime > targetTime - horizonMs) continue;

      const key = f.startTime;
      const existing = forecastMap.get(key);
      if (!existing || new Date(f.publishTime).getTime() > new Date(existing.publishTime).getTime()) {
        forecastMap.set(key, {
          publishTime: f.publishTime,
          generation: f.generation,
        });
      }
    }

    const forecasts = Array.from(forecastMap.entries()).map(([startTime, data]) => ({
      startTime,
      generation: data.generation,
      publishTime: data.publishTime,
    }));

    return NextResponse.json({ actuals, forecasts });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
