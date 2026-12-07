"""FastAPI application for the job feed."""

from pathlib import Path
from typing import Any

from fastapi import FastAPI, Query
from fastapi.staticfiles import StaticFiles

from jobfeed.feed import load, search

BACKEND_DIR = Path(__file__).resolve().parent
ROOT = BACKEND_DIR.parent
JOBS: list[dict[str, Any]] = load(ROOT / "data" / "jobs.json")

app = FastAPI(title="Job Feed API", version="1.0.0")


@app.get("/jobs")
def get_jobs(
    city: str | None = None,
    q: str | None = None,
    fresher_only: bool = Query(default=True),
) -> list[dict[str, Any]]:
    """Return jobs matching city, role query, and experience filters."""
    return search(JOBS, city=city, role_contains=q, fresher_only=fresher_only)


# Keep the API route above this catch-all static mount so /jobs still reaches FastAPI.
app.mount(
    "/",
    StaticFiles(directory=BACKEND_DIR / "static", html=True),
    name="frontend",
)
