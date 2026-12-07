# job-feed-starter

A small job feed API built from the 325 fictional posts in `data/jobs.json`.

## Run locally

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
python -m uvicorn main:app --reload
```

The API is available at `http://127.0.0.1:8000/jobs`; the root URL redirects to interactive API docs at `/docs`.

## Search API

`GET /jobs` accepts optional `city`, `q`, and `fresher_only` query parameters. City matching is case-insensitive and recognizes aliases; `q` partially matches the job title without regard to case. `fresher_only` defaults to `true`. Results are normalized, deduplicated, and sorted newest first. Invalid boolean values receive FastAPI's HTTP 422 response.

Example: `GET /jobs?city=Pune&q=analyst&fresher_only=true`

## Tests

```powershell
python -m pytest -q
```

## Deploy to Vercel

The root `main.py` exports the FastAPI `app`, which Vercel detects as a Python web application. Install the [Vercel CLI](https://vercel.com/docs/cli), sign in, then run `vercel` from the project directory. Confirm the generated preview URL and check `/jobs` before promoting or sharing the deployment.
