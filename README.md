<div align="center">

# 🛡️ CityShield AI

### A cinematic digital twin for exploring smart-city cyber risk

**Follow the signal from a connected city scene into an interactive infrastructure dashboard.**

<p><a href="https://cityshield-ai-seven.vercel.app"><strong>🚀 Open the live demo</strong></a></p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.7" />
  <img src="https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/SQLite-demo_data-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
</p>

[Features](#-take-a-tour) · [Quick start](#-quick-start) · [API](#-api-at-a-glance) · [Project layout](#-project-layout)

</div>

---

## ✨ Take a tour

CityShield AI is a **demo experience**, not a production security product. It combines an animated city story, sample infrastructure telemetry, and a local risk-analysis API.

<details open>
<summary><strong>🌆 City story</strong></summary>

- A full-screen city video intro leads into a scroll-controlled skyline story.
- Scroll through four scenes: the connected city, its infrastructure network, a simulated threat, and the response pipeline.
- Select city hotspots to inspect their sample telemetry.
- Choose **Explore** to open the dashboard as a separate view.

</details>

<details>
<summary><strong>🗺️ Digital twin</strong></summary>

- Filter the infrastructure dependency graph by sector.
- Select an asset to inspect its status, risk score, criticality, and dependencies.
- Toggle simulated cascading-impact links.
- Switch to an OpenStreetMap view centered on Mumbai.

> **Map accuracy:** The sample assets have diagram coordinates, not verified GPS coordinates. Their map markers are illustrative demo placements and do not indicate real infrastructure locations. The basemap is provided by OpenStreetMap and requires an internet connection.

</details>

<details>
<summary><strong>🚨 Command centre</strong></summary>

- Review sample security events and threat correlations.
- Run the Isolation Forest scan against the demo telemetry.
- Simulate a synthetic threat or reset the demo data.

</details>

<details>
<summary><strong>🧠 Under the hood</strong></summary>

The React and TypeScript frontend talks to a FastAPI backend. The backend stores demo assets, events, and correlations in SQLite and uses scikit-learn for its Isolation Forest scan.

The intro video is muted for browser autoplay compatibility. Visitors can skip it if autoplay is unavailable or they prefer to continue directly to the experience.

</details>

## 🚀 Quick start

You’ll need Python with `pip`, and Node.js with `npm`.

### 1. Start the API

From the project root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

On Windows PowerShell, activate the environment with:

```powershell
.\.venv\Scripts\Activate.ps1
```

The API starts at `http://127.0.0.1:8000`. FastAPI’s interactive API docs are available at [`/docs`](http://127.0.0.1:8000/docs).

### 2. Start the frontend

Open a second terminal at the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. Vite forwards `/api` requests to the backend on port `8000`.

<details>
<summary><strong>Useful commands</strong></summary>

From `frontend/`:

```bash
npm run dev       # Start the development server
npm run build     # Type-check and create a production build
npm run preview   # Preview the production build locally
```

Check backend health:

```bash
curl http://127.0.0.1:8000/api/health
```

</details>

## ☁️ Deploy to Vercel

The root `vercel.json` configures the Vite frontend and FastAPI backend as Vercel Services: `/api/*` requests go to FastAPI, and other routes go to the frontend.

From the project root, run:

```bash
npx vercel@latest deploy --prod
```

Sign in or create a Vercel project when prompted. The demo SQLite database uses the function's temporary `/tmp` storage on Vercel, so simulated changes are not durable across cold starts. Use persistent database storage before relying on this setup beyond a demo.

## 🔌 API at a glance

| Method | Endpoint | Purpose |
|:--|:--|:--|
| `GET` | `/api/health` | Backend and demo-model status |
| `GET` | `/api/assets` | Infrastructure assets and dependencies |
| `GET` | `/api/events` | Latest sample security events |
| `GET` | `/api/correlations` | Correlated demo threats |
| `POST` | `/api/scan` | Run an ML scan |
| `POST` | `/api/simulate-threat` | Add a synthetic threat event |
| `POST` | `/api/reset` | Restore baseline demo data |

## 🧭 Project layout

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI routes and startup
│   │   ├── database.py         # SQLite schema and demo seed data
│   │   └── ml_engine.py        # Isolation Forest and risk scoring
│   └── requirements.txt
└── frontend/
    ├── public/
    │   ├── city-background.png
    │   └── city-intro.mp4
    └── src/
        ├── api/                # Frontend API client
        └── components/         # Story, digital twin, and command centre
```

## ⚠️ Demo scope

- The threat events and asset data are synthetic demonstration data.
- Risk scores and cascading effects are modeled outputs, not live incident reports.
- Map markers are illustrative, not geolocated infrastructure.
- Do not use this demo to make operational security or emergency-response decisions.

---

<div align="center">

Built to make connected-city risk easier to explore — one scroll, signal, and dependency at a time.

</div>
