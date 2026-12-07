# job-feed-starter

A small job feed application built from the 325 fictional posts in `data/jobs.json`.

## Run locally

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
python -m uvicorn main:app --reload
```

The mobile-first job page is available at `http://127.0.0.1:8000/`. The API is available at `/jobs`, and interactive API docs are at `/docs`.

## Search API

The page loads fresher-only posts from `GET /jobs?fresher_only=true`, then filters them by city and partial title/company text in the browser. `GET /jobs` also accepts optional `city`, `q`, and `fresher_only` query parameters. City matching is case-insensitive and recognizes aliases; `q` partially matches the job title without regard to case. `fresher_only` defaults to `true`. Results are normalized, deduplicated, and sorted newest first.

Example: `GET /jobs?city=Pune&q=analyst&fresher_only=true`

## Tests

```powershell
python -m pytest -q
```

## Deploy to Vercel

The root `main.py` exports the FastAPI `app`, which Vercel detects as a Python web application. Install the [Vercel CLI](https://vercel.com/docs/cli), sign in, then run `vercel` from the project directory. Confirm the generated preview URL, check the job page at `/`, and check the API at `/jobs` before promoting or sharing the deployment.
