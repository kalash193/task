import { useMemo, useState } from "react";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { JobCard } from "./components/JobCard";
import { StateMessage } from "./components/StateMessage";
import { useJobs } from "./hooks/useJobs";

export function App() {
  const { jobs, status, errorMessage, reload } = useJobs();
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const cities = useMemo(() => {
    const unique = new Set<string>();
    for (const job of jobs) {
      if (typeof job.city === "string" && job.city.trim()) {
        unique.add(job.city.trim());
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [jobs]);

  const filteredJobs = useMemo(() => {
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
  }, [jobs, query, selectedCity]);

  const hasActiveFilters = query.trim().length > 0 || selectedCity !== "";

  function handleReset() {
    setQuery("");
    setSelectedCity("");
  }

  return (
    <div className="app-shell">
      <Header />

      <main className="shell">
        <section className="hero" aria-labelledby="page-title">
          <p className="eyebrow">Made for your first step</p>
          <h1 id="page-title">
            Find a role.
            <br />
            Find your start.
          </h1>
          <p className="hero-copy">
            Explore fresher-friendly jobs and internships. Search by title,
            role, or company, then narrow it down to your city.
          </p>

          <FilterBar
            query={query}
            city={selectedCity}
            cities={cities}
            hasActiveFilters={hasActiveFilters}
            onQueryChange={setQuery}
            onCityChange={setSelectedCity}
            onReset={handleReset}
          />
        </section>

        <section className="results-section" aria-labelledby="results-title">
          <div className="results-head">
            <div>
              <h2 id="results-title">Fresh opportunities</h2>
              <p className="results-meta">
                {hasActiveFilters
                  ? "Showing matches in the fresher feed."
                  : "Sorted newest first from the live job feed."}
              </p>
            </div>
            {status === "success" && (
              <span className="result-count" aria-live="polite">
                {filteredJobs.length}{" "}
                {filteredJobs.length === 1 ? "role" : "roles"}
              </span>
            )}
          </div>

          <div
            className="job-list"
            aria-live="polite"
            aria-busy={status === "loading"}
          >
            {status === "loading" && (
              <StateMessage
                title="Finding your next start…"
                description="Loading fresher-friendly roles from the job feed."
              />
            )}

            {status === "error" && (
              <StateMessage
                variant="error"
                title="We couldn’t load the job feed."
                description={
                  errorMessage || "Please check that the API server is running."
                }
                actionLabel="Try again"
                onAction={reload}
              />
            )}

            {status === "success" && filteredJobs.length === 0 && (
              <StateMessage
                title="No roles match those filters."
                description="Try another job title, clear your search, or pick a different city."
                actionLabel={hasActiveFilters ? "Reset filters" : undefined}
                onAction={hasActiveFilters ? handleReset : undefined}
              />
            )}

            {status === "success" &&
              filteredJobs.map((job, index) => (
                <JobCard
                  key={job.id ?? `${job.company}-${job.title}-${index}`}
                  job={job}
                />
              ))}
          </div>
        </section>
      </main>

      <footer className="shell footer">
        Fictional listings for the Beep engineering task &middot;{" "}
        <a href="/docs" target="_blank" rel="noopener noreferrer">
          API docs
        </a>
      </footer>
    </div>
  );
}

export default App;
