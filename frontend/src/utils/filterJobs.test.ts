import assert from "node:assert/strict";
import test from "node:test";
import type { Job } from "../types/job.ts";
import { extractUniqueCities, filterJobs } from "./filterJobs.ts";

const SAMPLE_JOBS: Job[] = [
  {
    id: "J001",
    title: "Frontend Developer",
    company: "Quanta AI",
    city: "Bengaluru",
    experience: "0 to 1 year",
    posted_on: "2026-11-22",
    url: "https://jobs.example.com/1",
  },
  {
    id: "J006",
    title: "Data Analyst",
    company: "Acme Labs",
    city: "New Delhi",
    experience: "0-2 yrs",
    posted_on: "2026-11-16",
    url: "https://jobs.example.com/6",
  },
  {
    id: "J010",
    title: "Junior Data Analyst",
    company: "Beta Corp",
    city: "Pune",
    experience: "Fresher",
    posted_on: "2026-12-01",
    url: "https://jobs.example.com/10",
  },
];

test("extractUniqueCities returns sorted unique cities", () => {
  assert.deepEqual(extractUniqueCities(SAMPLE_JOBS), [
    "Bengaluru",
    "New Delhi",
    "Pune",
  ]);
});

test("filterJobs searches title and company case-insensitively", () => {
  const byTitle = filterJobs(SAMPLE_JOBS, "analyst", "");
  assert.deepEqual(
    byTitle.map((j) => j.id),
    ["J006", "J010"],
  );

  const byCompany = filterJobs(SAMPLE_JOBS, "quanta", "");
  assert.deepEqual(
    byCompany.map((j) => j.id),
    ["J001"],
  );
});

test("filterJobs filters by city", () => {
  const result = filterJobs(SAMPLE_JOBS, "", "Pune");
  assert.deepEqual(
    result.map((j) => j.id),
    ["J010"],
  );
});

test("filterJobs combines search query and city filter", () => {
  const result = filterJobs(SAMPLE_JOBS, "analyst", "Pune");
  assert.deepEqual(
    result.map((j) => j.id),
    ["J010"],
  );
});

test("filterJobs returns all jobs when filters are reset and empty array on no match", () => {
  assert.equal(filterJobs(SAMPLE_JOBS, "", "").length, 3);
  assert.deepEqual(filterJobs(SAMPLE_JOBS, "nonexistent", "Pune"), []);
});
