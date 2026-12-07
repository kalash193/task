# Notes
- Broken: city aliases were case-sensitive, experience parsing used the max value, and dedupe keys used raw text.
- Backend (preserved): `jobfeed/feed.py` normalizes cities/URLs, parses min years, and serves `GET /jobs` via `main.py`.
- Frontend added (`web/`): built a React + TypeScript + Vite job-feed UI consuming `GET /jobs?fresher_only=true`.
- Added reusable components (`Header`, `FilterBar`, `JobCard`, `StateMessage`), separate API/hook layers, and a Reset filters button.
- Added loading, error (with retry), and empty states, plus mobile-first responsive CSS across mobile, tablet, and desktop.
- Discarded: skipped external UI/state/router libraries to keep the bundle minimal; left `frontend/index.html` intact for root tests.
- Verified: `pytest -q` (9 passed), `tsc -b && vite build` passed, and Vite dev proxy `/jobs` returned 206 fresher jobs.
- Incomplete: interactive browser UI testing (Chrome remote debugging unavailable) and live Vercel deployment (no CLI/credentials).
