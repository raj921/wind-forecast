# UK Wind Power Forecast Monitor

A web application and analysis toolkit for monitoring the accuracy of UK national wind power generation forecasts, using data from the BMRS Elexon API.

---

## 1. Details of files and directories

```
wind-forecast/
├── src/
│   └── app/
│       ├── api/
│       │   └── data/
│       │       └── route.ts      # Backend API: fetches FUELHH (actuals) & WINDFOR (forecasts) from Elexon BMRS
│       ├── page.tsx              # Main dashboard: time range, horizon slider, chart, MAE/RMSE cards
│       ├── layout.tsx            # Root layout, metadata, fonts (Geist)
│       └── globals.css           # Global Tailwind styles
├── notebooks/
│   ├── forecast_error_analysis.ipynb   # Error stats, distribution, horizon/time analysis, heatmaps
│   └── wind_reliability_analysis.ipynb # Time series, diurnal patterns, ramp rates, capacity factor, recommendations
├── package.json                 # Next.js 16, React 19, Recharts, date-fns
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── next-env.d.ts
├── .gitignore
└── README.md
```

| Path | Purpose |
|------|--------|
| `src/app/api/data/route.ts` | GET handler; query params: `startTime`, `endTime`, `horizonHours`. Returns `{ actuals, forecasts }` from Elexon. |
| `src/app/page.tsx` | Client UI: date/time inputs, horizon slider (0–48h), Recharts line chart, MAE/RMSE/data-point cards. |
| `src/app/layout.tsx` | App shell and metadata. |
| `notebooks/forecast_error_analysis.ipynb` | Python analysis of forecast errors (MAE, RMSE, bias, percentiles, by horizon and time of day). |
| `notebooks/wind_reliability_analysis.ipynb` | Python analysis of wind reliability, capacity factor, low-wind events, ramp rates, and recommendations. |

---

## 2. How to start the application

### Prerequisites

- **Node.js 18+**
- **Python 3.9+** (only for running the Jupyter notebooks)

### Web app

```bash
cd wind-forecast
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Production build:**

```bash
npm run build
npm start
```

### Notebooks (optional)

```bash
pip install jupyter pandas numpy matplotlib seaborn requests
jupyter notebook notebooks/
```

---

## 3. Link to the deployed application

**Live app:** [Add your Vercel or Heroku URL here after deployment]

*(Replace the line above with your actual deployment link before submission.)*

---

## Tech stack

- **App:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Recharts, date-fns  
- **Data:** BMRS Elexon API (FUELHH for actual wind generation, WINDFOR for forecasts)  
- **Analysis:** Python, Jupyter, Pandas, Matplotlib, Seaborn  

## Data sources

- **Actual generation:** [FUELHH](https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/FUELHH/stream) (fuelType = WIND)  
- **Forecasts:** [WINDFOR](https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/WINDFOR/stream)  

## Features

- **Web app:** Interactive date/time range (Jan 2024), configurable forecast horizon (0–48h), dual-line chart (actual vs forecast), MAE/RMSE and matched data points, responsive layout, live Elexon API calls.  
- **Notebooks:** Forecast error analysis (stats, distributions, horizon/time heatmaps); wind reliability analysis (time series, diurnal patterns, ramp rates, capacity factor, recommendations).
