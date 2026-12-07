import type { Job } from "../types/job";

export function extractUniqueCities(jobs: Job[]): string[] {
  const unique = new Set<string>();
  for (const job of jobs) {
    if (typeof job.city === "string" && job.city.trim()) {
      unique.add(job.city.trim());
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

export function filterJobs(
  jobs: Job[],
  query: string,
  selectedCity: string,
): Job[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return jobs.filter((job) => {
    const title =
      typeof job.title === "string" ? job.title.toLocaleLowerCase() : "";
    const company =
      typeof job.company === "string" ? job.company.toLocaleLowerCase() : "";
    const matchesText =
      !normalizedQuery ||
      title.includes(normalizedQuery) ||
      company.includes(normalizedQuery);
    const matchesCity = !selectedCity || job.city?.trim() === selectedCity;
    return matchesText && matchesCity;
  });
}
