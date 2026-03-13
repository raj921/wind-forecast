# UK Wind Power Forecast Monitor

A web application and analysis toolkit for monitoring the accuracy of UK national wind power generation forecasts, using data from the BMRS Elexon API.

## Project Structure

```
wind-forecast/
├── src/
│   └── app/
│       ├── api/data/route.ts    # Backend API route - fetches & processes Elexon data
│       ├── page.tsx             # Main dashboard UI (React + Recharts)
│       ├── layout.tsx           # App layout with metadata
│       └── globals.css          # Global styles
├── notebooks/
│   ├── forecast_error_analysis.ipynb   # Forecast error characteristics analysis
│   └── wind_reliability_analysis.ipynb # Wind reliability & capacity recommendation
├── package.json
├── next.config.ts
├── tailwind.config.ts
└── README.md
```

## Features

### Web Application
- **Interactive time range selection** — pick start/end dates within January 2024
- **Configurable forecast horizon** — slider from 0 to 48 hours
- **Dual-line chart** — actual generation (blue) vs forecast (green)
- **Error metrics cards** — MAE, RMSE, and matched data point count
- **Responsive design** — works on desktop and mobile
- **Real-time API calls** — fetches live data from BMRS Elexon

### Analysis Notebooks

**1. Forecast Error Analysis** (`notebooks/forecast_error_analysis.ipynb`)
- Overall error statistics (MAE, RMSE, bias, P90/P95/P99)
- Error distribution visualization
- Error vs forecast horizon relationship
- Error by time of day
- Error vs actual generation level
- Error heatmap (horizon x time of day)
- Day-by-day error analysis

**2. Wind Reliability Analysis** (`notebooks/wind_reliability_analysis.ipynb`)
- Full month time series visualization
- Generation distribution & percentile analysis
- Diurnal wind patterns
- Low-wind event duration analysis
- Ramp rate analysis
- Capacity factor assessment
- Reliability recommendation with supporting evidence

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+ (for notebooks)

### Install & Run

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### Run Notebooks

```bash
pip install jupyter pandas numpy matplotlib seaborn requests
jupyter notebook notebooks/
```

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Data**: BMRS Elexon API
- **Analysis**: Python, Pandas, Matplotlib, Seaborn

## Data Sources

- **Actual generation**: [FUELHH dataset](https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/FUELHH/stream) (fuelType = WIND)
- **Forecasts**: [WINDFOR dataset](https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/WINDFOR/stream)

## AI Tools Used

This project was built with assistance from Claude (Anthropic) via Claude Code CLI for:
- Scaffolding the Next.js application
- API integration with BMRS Elexon
- Chart component implementation
- Notebook structure and visualization code

The analysis logic, interpretation, and recommendations in the notebooks represent original analytical work.

## Deployed Application

[Link to deployed app on Vercel] — *(to be added after deployment)*
