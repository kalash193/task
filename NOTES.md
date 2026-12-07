# Notes
- Broken: city aliases were case-sensitive, experience parsing used the max value, and dedupe keys used raw text.
- Backend (preserved in `backend/`): `jobfeed/feed.py` normalizes cities/URLs, parses min years, and serves `GET /jobs`.
- Frontend (`frontend/`): built a React + TypeScript + Vite job-feed UI consuming `GET /jobs?fresher_only=true`.
- Structure: organized into `frontend/` (`components/`, `hooks/`, `services/`, `styles/`, `types/`, `utils/`) and `backend/`.
- Added reusable components, loading/error (with retry)/empty states, combined search + city filter, and Reset filters.
- Discarded: skipped external UI/state/router libraries; kept `backend/static/index.html` so supplied tests pass unmodified.
- Verified: `pytest -q` (9 passed), `npm test` (5 passed), `npm run build` (`tsc -b && vite build`) passed, and `/jobs` API verified.
- Incomplete: interactive browser UI testing (Chrome remote debugging unavailable) and live Vercel deployment (no credentials).
