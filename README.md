# job-feed-starter

A full-stack fresher job feed application built on the 325 fictional posts in `data/jobs.json`.

- **Frontend (`frontend/`)**: React + TypeScript + Vite single-page application consuming `GET /jobs?fresher_only=true`.
- **Backend (`backend/`)**: Supporting FastAPI service exposing `GET /jobs` (with `city`, `q`, and `fresher_only` filters).

## Project structure

```text
├── frontend/                 # React + TypeScript + Vite application
│   ├── src/
│   │   ├── components/       # Header, FilterBar, JobCard, StateMessage
│   │   ├── hooks/            # useJobs data-fetching hook
│   │   ├── services/         # API client (jobs.ts)
│   │   ├── styles/           # Responsive mobile-first CSS (index.css)
│   │   ├── types/            # TypeScript interfaces (job.ts)
│   │   ├── utils/            # Filtering, formatting, and unit tests
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vercel.json
│   └── vite.config.ts
├── backend/                  # Supporting FastAPI backend
│   ├── jobfeed/              # Normalization, deduplication, and search logic
│   ├── static/index.html     # Static fallback served by FastAPI root (for supplied tests)
│   ├── main.py               # FastAPI app (/jobs API + static mount)
│   ├── requirements.txt
│   └── requirements-dev.txt
├── data/jobs.json            # 325 fictional job listings
├── tests/                    # Supplied backend & API tests
├── .env.example              # Optional VITE_API_BASE_URL configuration
├── package.json              # Root convenience scripts (dev, build, preview, test)
└── pyproject.toml            # Pytest pythonpath configuration
```

## Backend setup (`backend/`)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements-dev.txt
python -m uvicorn main:app --app-dir backend --reload --port 8000
```

The API is available at `http://127.0.0.1:8000/jobs` and interactive docs at `http://127.0.0.1:8000/docs`. `backend/main.py` resolves `data/jobs.json` relative to the project root, so it works regardless of your current working directory.

## Frontend setup (`frontend/`)

Requires Node.js 18+ and npm.

```powershell
cd frontend
npm install
npm run dev
```

The React app runs at `http://localhost:5173`. During local development, `frontend/vite.config.ts` proxies `/jobs` requests to `http://127.0.0.1:8000`.

## Run the complete project locally

From the repository root, run:

```powershell
npm run dev
```

`frontend/scripts/dev.mjs` automatically starts the supporting FastAPI backend on `http://127.0.0.1:8000` (if it isn't already running) and launches the Vite dev server on `http://localhost:5173`. You can also start the backend separately in Terminal 1 (`python -m uvicorn main:app --app-dir backend --reload --port 8000`) and Vite in Terminal 2 (`npm run dev`).

## API integration details

- `frontend/src/services/jobs.ts` fetches fresher-friendly jobs from `${VITE_API_BASE_URL}/jobs?fresher_only=true` (where `VITE_API_BASE_URL` defaults to `""` for same-origin or Vite proxy use).
- `GET /jobs` also accepts optional `city`, `q`, and `fresher_only` query parameters; results are normalized, deduplicated, and sorted newest first.
- Client-side filtering in `frontend/src/utils/filterJobs.ts` combines the search query (matching job title or company) and city dropdown, with a **Reset filters** action and loading/error/empty states.

## Tests

Run the supplied backend test suite and frontend unit tests from the repository root:

```powershell
python -m pytest -q
npm test
```

## Build & Deployment (Vercel)

### Frontend production build

```powershell
npm run build
```

TypeScript type-checking (`tsc -b`) and Vite bundling output static assets to `frontend/dist/`.

### Deploy to Vercel

- **React frontend (`frontend/`)**: Create a Vercel project with Root Directory set to `frontend`, Framework Preset `Vite`, Build Command `npm run build`, and Output Directory `dist` (configured in `frontend/vercel.json`). Set `VITE_API_BASE_URL` in Vercel environment variables if the FastAPI backend is hosted on a separate origin (note: cross-origin deployment requires CORS headers on the backend or a proxy rewrite).
