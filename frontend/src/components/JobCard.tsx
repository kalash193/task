import type { Job } from "../types/job";
import { formatPostedDate, getSafeHttpUrl } from "../utils/format";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  const title = job.title?.trim() || "Untitled role";
  const company = job.company?.trim() || "Company not listed";
  const city = job.city?.trim() || "Location not listed";
  const experience = job.experience?.trim() || "Experience not listed";
  const description = job.description?.trim();
  const postedLabel = formatPostedDate(job.posted_on);
  const safeUrl = getSafeHttpUrl(job.url);

  return (
    <article className="job-card">
      <div className="card-top">
        <span className="company" title={company}>
          {company}
        </span>
        <span className="tag">Fresher friendly</span>
      </div>

      <h3 className="job-title">{title}</h3>

      {description && <p className="job-description">{description}</p>}

      <dl className="details">
        <div className="detail">
          <dt className="sr-only">City</dt>
          <dd>&#x2316; {city}</dd>
        </div>
        <div className="detail">
          <dt className="sr-only">Experience</dt>
          <dd>&#x25F7; {experience}</dd>
        </div>
        <div className="detail">
          <dt className="sr-only">Posted date</dt>
          <dd>Posted {postedLabel}</dd>
        </div>
      </dl>

      {safeUrl ? (
        <a
          className="apply-link"
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          View role &#x2197;
        </a>
      ) : (
        <span className="apply-link apply-link--disabled" aria-disabled="true">
          Link unavailable
        </span>
      )}
    </article>
  );
}
