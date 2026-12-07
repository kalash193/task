"""Load, normalize, and search job posts from the starter data set."""

from __future__ import annotations

import json
import re
import unicodedata
from datetime import date, datetime
from pathlib import Path
from typing import Any, Iterable, Mapping
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}
TRACKING_PARAMETERS = {
    "fbclid",
    "gclid",
    "dclid",
    "msclkid",
    "ref",
    "source",
    "campaign",
    "igshid",
    "mc_cid",
    "mc_eid",
    "vero_id",
}


DEFAULT_DATA_PATH = Path(__file__).resolve().parent.parent.parent / "data" / "jobs.json"


def load(path: str | Path = DEFAULT_DATA_PATH) -> list[dict[str, Any]]:
    """Read the JSON job feed from *path*."""
    with open(path, encoding="utf-8") as feed_file:
        jobs = json.load(feed_file)
    if not isinstance(jobs, list):
        raise ValueError("Job feed must contain a JSON list")
    return jobs


def _clean_text(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    return " ".join(unicodedata.normalize("NFKC", value).split())


def normalize_city(city: Any) -> str:
    """Return a consistently cased city name, applying known aliases."""
    value = _clean_text(city)
    if not value:
        return ""
    return CITY_ALIASES.get(value.casefold(), value.title())


def min_years(experience: Any) -> int | float | None:
    """Return the lowest numeric experience accepted by a post."""
    value = _clean_text(experience).casefold()
    if not value:
        return None
    if "fresher" in value or "intern" in value:
        return 0
    numbers = [float(number) for number in re.findall(r"\d+(?:\.\d+)?", value)]
    if not numbers:
        return None
    minimum = min(numbers)
    return int(minimum) if minimum.is_integer() else minimum


def is_fresher(job: Mapping[str, Any]) -> bool:
    """A post is for freshers if its lowest accepted experience is 0 or 1."""
    years = min_years(job.get("experience"))
    return years is not None and years <= 1


def _normalized_url(value: Any) -> str:
    """Canonicalize a URL and discard common analytics/tracking parameters."""
    url = _clean_text(value)
    if not url:
        return ""
    try:
        parts = urlsplit(url)
        scheme = parts.scheme.casefold()
        netloc = parts.netloc.casefold()
        if scheme == "https" and netloc.endswith(":443"):
            netloc = netloc[:-4]
        elif scheme == "http" and netloc.endswith(":80"):
            netloc = netloc[:-3]
        path = parts.path.rstrip("/") or ("/" if parts.path else "")
        query = [
            (key, val)
            for key, val in parse_qsl(parts.query, keep_blank_values=True)
            if not key.casefold().startswith("utm_") and key.casefold() not in TRACKING_PARAMETERS
        ]
        query.sort(key=lambda item: (item[0].casefold(), item[1]))
        return urlunsplit((scheme, netloc, path, urlencode(query, doseq=True), ""))
    except (TypeError, ValueError):
        return url.casefold()


def _duplicate_key(job: Mapping[str, Any]) -> tuple[str, str, str, str]:
    company = _clean_text(job.get("company")).casefold()
    title = _clean_text(job.get("title")).casefold()
    city = normalize_city(job.get("city")).casefold()
    url = _normalized_url(job.get("url"))
    return company, title, city, url


def dedupe(jobs: Iterable[Mapping[str, Any]]) -> list[Mapping[str, Any]]:
    """Remove repeated company/title/city/URL records, preserving first occurrence."""
    seen: set[tuple[str, str, str, str]] = set()
    unique: list[Mapping[str, Any]] = []
    for job in jobs:
        if not isinstance(job, Mapping):
            continue
        key = _duplicate_key(job)
        if key not in seen:
            seen.add(key)
            unique.append(job)
    return unique


def fresher_feed(jobs: Iterable[Mapping[str, Any]]) -> list[dict[str, Any]]:
    """Return unique fresher posts with normalized city names."""
    return [
        dict(job, city=normalize_city(job.get("city")))
        for job in dedupe(
            job for job in jobs if isinstance(job, Mapping) and is_fresher(job)
        )
    ]


def _posted_date(job: Mapping[str, Any]) -> date:
    value = _clean_text(job.get("posted_on"))
    if not value:
        return date.min
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).date()
    except ValueError:
        try:
            return date.fromisoformat(value)
        except ValueError:
            return date.min


def search(
    jobs: Iterable[Mapping[str, Any]],
    city: str | None = None,
    role_contains: str | None = None,
    fresher_only: bool = True,
) -> list[dict[str, Any]]:
    """Filter jobs by city and partial role text, newest posts first."""
    candidates = fresher_feed(jobs) if fresher_only else [
        dict(job, city=normalize_city(job.get("city")))
        for job in dedupe(jobs)
    ]
    wanted_city = normalize_city(city).casefold()
    wanted_role = _clean_text(role_contains).casefold()

    matches = [
        job
        for job in candidates
        if (not wanted_city or normalize_city(job.get("city")).casefold() == wanted_city)
        and (not wanted_role or wanted_role in _clean_text(job.get("title")).casefold())
    ]
    return sorted(matches, key=lambda job: _posted_date(job), reverse=True)
