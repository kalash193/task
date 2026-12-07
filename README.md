# job-feed-starter

A full-stack fresher job feed application built on the 325 fictional posts in `data/jobs.json`.

- **Backend (`main.py`, `jobfeed/`)**: FastAPI service exposing `GET /jobs` (with `city`, `q`, and `fresher_only` filters) and serving the static fallback page in `frontend/`.
- **Frontend (`web/`)**: React + TypeScript + Vite single-page application consuming `GET /jobs?fresher_only=true`.

## Project structure

```text
├── data/jobs.json          # 325 fictional job listings
├── frontend/index.html     # Static fallback served by FastAPI root (required by tests)
├── jobfeed/                # Backend normalization, deduplication, and search logic
├── main.py                 # FastAPI app (/jobs API + static mount)
├── tests/                  # Supplied backend & API tests
├── package.json            # Root convenience scripts (dev, build, preview, test)
└── web/                    # React + TypeScript + Vite frontend application
    ├── src/api/            # API client (jobs.ts)
    ├── src/components/     # Reusable UI components (Header, FilterBar, JobCard, StateMessage)
    ├── src/hooks/          # Data-fetching hook (useJobs.ts)
    ├── src/types/          # TypeScript interfaces (job.ts)
    └── src/utils/          # Filtering, formatting, and unit tests
```

## Backend setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
python -m uvicorn main:app --reload --port 8000
```

The API is available at `http://127.0.0.1:8000/jobs` and interactive docs at `http://127.0.0.1:8000/docs`.

## Frontend setup (`web/`)

Requires Node.js 18+ and npm.

```powershell
cd web
npm install
npm run dev
```

The React app runs at `http://localhost:5173`. During local development, `web/vite.config.ts` proxies `/jobs` requests to `http://127.0.0.1:8000`.

## Run the complete project locally

1. Start the FastAPI backend in one terminal:
   ```powershell
   .\.venv\Scripts\Activate.ps1
   python -m uvicorn main:app --reload --port 8000
   ```
2. Start the React frontend in a second terminal:
   ```powershell
   cd web
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## API integration details

- `web/src/api/jobs.ts` fetches fresher-friendly jobs from `${VITE_API_BASE_URL}/jobs?fresher_only=true` (where `VITE_API_BASE_URL` defaults to `""` for same-origin or Vite proxy use).
- `GET /jobs` also accepts optional `city`, `q`, and `fresher_only` query parameters; results are normalized, deduplicated, and sorted newest first.
- Client-side filtering in `web/src/App.tsx` combines the search query (matching job title or company) and city dropdown, with a **Reset filters** action and loading/error/empty states.

## Tests

Run the backend test suite from the repository root:

```powershell
python -m pytest -q
```

## Build & Deployment (Vercel)

### Frontend production build

```powershell
cd web
npm run build
```

TypeScript type-checking (`tsc -b`) and Vite bundling output static assets to `web/dist/`.

### Deploy to Vercel

- **React frontend (`web/`)**: Create a Vercel project with Root Directory set to `web`, Framework Preset `Vite`, Build Command `npm run build`, and Output Directory `dist` (configured in `web/vercel.json`). Set `VITE_API_BASE_URL` in Vercel environment variables if the FastAPI backend is hosted on a separate origin (note: cross-origin deployment requires CORS headers on the backend or a proxy rewrite).
- **Combined FastAPI + static fallback (root)**: The root `main.py` exports the FastAPI `app`, which Vercel detects as a Python web application serving `/` and `/jobs` from the same origin.
