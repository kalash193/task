import type { Job } from "../types/job";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

/**
 * Fetch fresher-friendly jobs from the FastAPI backend.
 */
export async function fetchFresherJobs(signal?: AbortSignal): Promise<Job[]> {
  const response = await fetch(`${API_BASE_URL}/jobs?fresher_only=true`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Job feed request failed with status ${response.status}`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Job feed response was not a list");
  }

  return data.filter(
    (item): item is Job => item !== null && typeof item === "object",
  );
}
