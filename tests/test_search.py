from pathlib import Path

import pytest
from pydantic import TypeAdapter, ValidationError

from jobfeed.feed import search


JOBS = [
    {
        "id": "new",
        "title": "Junior Data Analyst",
        "company": "Acme",
        "city": "pune",
        "experience": "0-2 yrs",
        "posted_on": "2026-12-01",
    },
    {
        "id": "experienced",
        "title": "Senior Analyst",
        "company": "Acme",
        "city": "Pune",
        "experience": "5+ years",
        "posted_on": "2026-12-02",
    },
    {
        "id": "older",
        "title": "Business Analyst",
        "company": "Beta",
        "city": "Bangalore",
        "experience": "Fresher",
        "posted_on": "2026-11-01",
    },
    {"id": "missing", "title": "Office Assistant", "company": "Gamma"},
]


def test_city_and_partial_case_insensitive_role_filters():
    result = search(JOBS, city="PUNE", role_contains="ANAL", fresher_only=False)
    assert [job["id"] for job in result] == ["experienced", "new"]


def test_fresher_filter_and_newest_first():
    result = search(JOBS, fresher_only=True)
    assert [job["id"] for job in result] == ["new", "older"]


def test_empty_results_and_missing_optional_fields():
    assert search(JOBS, city="Chennai", fresher_only=False) == []
    assert search([{"title": "No experience given"}]) == []
    assert search([{"title": "No experience given"}], fresher_only=False) == [
        {"title": "No experience given", "city": ""}
    ]


def test_api_route_filters_and_registers_get(monkeypatch):
    import main

    monkeypatch.setattr(main, "JOBS", JOBS)
    route = next(route for route in main.app.routes if route.path == "/jobs")
    assert "GET" in route.methods
    result = main.get_jobs(city="Pune", q="analyst", fresher_only=True)
    assert [job["title"] for job in result] == ["Junior Data Analyst"]


def test_invalid_boolean_query_value_is_rejected():
    with pytest.raises(ValidationError):
        TypeAdapter(bool).validate_python("sometimes")


def test_deployment_root_serves_frontend_page():
    import main

    mount = next(route for route in main.app.routes if route.name == "frontend")
    assert mount.name == "frontend"
    page_path = Path(mount.app.directory) / "index.html"
    assert page_path.exists()
    with page_path.open(encoding="utf-8") as page_file:
        page = page_file.read()
    assert 'id="city-filter"' in page
    assert 'id="role-search"' in page
    assert 'fetch("/jobs?fresher_only=true"' in page
