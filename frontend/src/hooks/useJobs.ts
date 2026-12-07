import { useCallback, useEffect, useState } from "react";
import { fetchFresherJobs } from "../services/jobs";
import type { Job } from "../types/job";

type LoadStatus = "loading" | "success" | "error";

interface UseJobsResult {
  jobs: Job[];
  status: LoadStatus;
  errorMessage: string | null;
  reload: () => void;
}

export function useJobs(): UseJobsResult {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setErrorMessage(null);

    fetchFresherJobs(controller.signal)
      .then((data) => {
        setJobs(data);
        setStatus("success");
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setErrorMessage(
          err instanceof Error ? err.message : "Unable to load jobs.",
        );
        setStatus("error");
      });

    return () => {
      controller.abort();
    };
  }, [reloadToken]);

  return { jobs, status, errorMessage, reload };
}
