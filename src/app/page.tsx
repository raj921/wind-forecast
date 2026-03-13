"use client";

import { useState, useCallback, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format, parseISO } from "date-fns";
import type { ReactNode } from "react";

interface DataPoint {
  startTime: string;
  actual?: number;
  forecast?: number;
}

interface ApiResponse {
  actuals: { startTime: string; generation: number }[];
  forecasts: { startTime: string; generation: number; publishTime: string }[];
}

function formatDateForInput(date: Date): string {
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

export default function Home() {
  const [startTime, setStartTime] = useState(
    formatDateForInput(new Date("2024-01-15T00:00:00Z"))
  );
  const [endTime, setEndTime] = useState(
    formatDateForInput(new Date("2024-01-16T00:00:00Z"))
  );
  const [horizonHours, setHorizonHours] = useState(4);
  const [data, setData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{
    mae: number;
    rmse: number;
    matchedPoints: number;
  } | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const startISO = new Date(startTime).toISOString();
      const endISO = new Date(endTime).toISOString();

      const res = await fetch(
        `/api/data?startTime=${encodeURIComponent(startISO)}&endTime=${encodeURIComponent(endISO)}&horizonHours=${horizonHours}`
      );

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to fetch data");
      }

      const apiData: ApiResponse = await res.json();

      // Merge actuals and forecasts by startTime
      const merged = new Map<string, DataPoint>();

      for (const a of apiData.actuals) {
        merged.set(a.startTime, {
          startTime: a.startTime,
          actual: a.generation,
        });
      }

      for (const f of apiData.forecasts) {
        const existing = merged.get(f.startTime);
        if (existing) {
          existing.forecast = f.generation;
        } else {
          merged.set(f.startTime, {
            startTime: f.startTime,
            forecast: f.generation,
          });
        }
      }

      const sorted = Array.from(merged.values()).sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );

      setData(sorted);

      // Calculate error stats
      const paired = sorted.filter(
        (d) => d.actual !== undefined && d.forecast !== undefined
      );
      if (paired.length > 0) {
        const errors = paired.map((d) => d.actual! - d.forecast!);
        const absErrors = errors.map(Math.abs);
        const mae =
          absErrors.reduce((sum, e) => sum + e, 0) / absErrors.length;
        const rmse = Math.sqrt(
          errors.reduce((sum, e) => sum + e * e, 0) / errors.length
        );
        setStats({ mae: Math.round(mae), rmse: Math.round(rmse), matchedPoints: paired.length });
      } else {
        setStats(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [startTime, endTime, horizonHours]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatXAxis = (value: string) => {
    try {
      const d = parseISO(value);
      return format(d, "HH:mm\ndd/MM");
    } catch {
      return value;
    }
  };

  const formatTooltipLabel = (value: ReactNode) => {
    try {
      return format(parseISO(String(value)), "dd/MM/yyyy HH:mm");
    } catch {
      return String(value);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
          UK Wind Power Forecast Monitor
        </h1>
        <p className="text-gray-500 mb-6 text-sm">
          Comparing actual vs forecasted national wind power generation
        </p>

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Time
              </label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800"
                min="2024-01-01T00:00"
                max="2024-01-31T23:30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Time
              </label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800"
                min="2024-01-01T00:00"
                max="2024-01-31T23:30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Forecast Horizon: {horizonHours}h
              </label>
              <input
                type="range"
                min="0"
                max="48"
                step="1"
                value={horizonHours}
                onChange={(e) => setHorizonHours(parseInt(e.target.value))}
                className="w-full mt-2 accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0h</span>
                <span>24h</span>
                <span>48h</span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Stats Cards */}
        {stats && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
              <div className="text-xs text-gray-500 uppercase tracking-wide">MAE</div>
              <div className="text-xl md:text-2xl font-bold text-gray-800">{stats.mae.toLocaleString()} <span className="text-sm font-normal text-gray-500">MW</span></div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
              <div className="text-xs text-gray-500 uppercase tracking-wide">RMSE</div>
              <div className="text-xl md:text-2xl font-bold text-gray-800">{stats.rmse.toLocaleString()} <span className="text-sm font-normal text-gray-500">MW</span></div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
              <div className="text-xs text-gray-500 uppercase tracking-wide">Data Points</div>
              <div className="text-xl md:text-2xl font-bold text-gray-800">{stats.matchedPoints}</div>
            </div>
          </div>
        )}

        {/* Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
          {loading && (
            <div className="flex items-center justify-center h-96">
              <div className="flex flex-col items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="text-gray-500 text-sm">Loading data from BMRS API...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center h-96">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md text-center">
                <p className="text-red-700 text-sm">{error}</p>
                <button
                  onClick={fetchData}
                  className="mt-3 text-sm text-red-600 underline hover:text-red-800"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {!loading && !error && data.length === 0 && (
            <div className="flex items-center justify-center h-96 text-gray-400">
              No data available for the selected range
            </div>
          )}

          {!loading && !error && data.length > 0 && (
            <>
              <ResponsiveContainer width="100%" height={450}>
                <LineChart
                  data={data}
                  margin={{ top: 5, right: 20, left: 10, bottom: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="startTime"
                    tickFormatter={formatXAxis}
                    tick={{ fontSize: 11, fill: "#666" }}
                    interval="preserveStartEnd"
                    minTickGap={60}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#666" }}
                    tickFormatter={(v) =>
                      v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v.toString()
                    }
                    label={{
                      value: "Power (MW)",
                      angle: -90,
                      position: "insideLeft",
                      style: { textAnchor: "middle", fill: "#666", fontSize: 12 },
                    }}
                  />
                  <Tooltip
                    labelFormatter={formatTooltipLabel}
                    formatter={(value, name) => [
                      `${Number(value).toLocaleString()} MW`,
                      name === "actual" ? "Actual Generation" : "Forecast",
                    ]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Legend
                    formatter={(value) =>
                      value === "actual" ? "Actual Generation" : "Forecast"
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    stroke="#22C55E"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-center text-xs text-gray-400 mt-2">
                Target Time (UTC)
              </p>
            </>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Data source: BMRS Elexon | January 2024 | Forecast horizon: {horizonHours}h
        </p>
      </div>
    </div>
  );
}
