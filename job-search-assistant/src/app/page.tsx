"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

type Job = {
  id: string;
  title: string;
  company: string;
  country: string;
  location: string;
  listedAt?: string;
  applyUrl: string;
  matchReason: string;
  visaMentioned: "Yes" | "No" | "Unclear";
  jobType: string;
  skillSignals: string[];
};

const COUNTRY_ORDER = [
  "United Kingdom",
  "Netherlands",
  "Belgium",
  "Ireland",
  "Italy",
];

const PROFILE = {
  name: "Marwen Slimen",
  experience: "1.5+ years",
  skills:
    "Digital Marketing · Content Creation · Social Media Management · Videography · Video Editing · Graphic Design · WordPress · SEO fundamentals",
  portfolio: "https://your-portfolio-link.com",
};

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle"
  );
  const [feedback, setFeedback] = useState<string>("");
  const [selectedCountry, setSelectedCountry] = useState<string>("All");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/jobs", { cache: "no-store" });

      if (!res.ok) {
        throw new Error("Failed to fetch jobs");
      }

      const data = await res.json();
      const jobsPayload: Job[] = data.jobs ?? [];
      setJobs(jobsPayload);
      setFeedback(data.message ?? "");
      setStatus("ready");
      setLastUpdated(new Date().toISOString());
    } catch (error) {
      console.error(error);
      setStatus("error");
      setFeedback(
        "We couldn’t refresh listings right now. Please try again in a moment."
      );
    }
  }, []);

  useEffect(() => {
    loadJobs().catch(() => {
      // initial load errors already handled in state
    });
  }, [loadJobs]);

  const filteredJobs = useMemo(() => {
    if (selectedCountry === "All") return jobs;
    return jobs.filter((job) => job.country === selectedCountry);
  }, [jobs, selectedCountry]);

  const groupedByCountry = useMemo(() => {
    const groups = new Map<string, Job[]>();
    for (const job of filteredJobs) {
      if (!groups.has(job.country)) {
        groups.set(job.country, []);
      }
      groups.get(job.country)?.push(job);
    }
    return groups;
  }, [filteredJobs]);

  const sortedCountryBuckets = useMemo(() => {
    if (!groupedByCountry.size) return [];
    const order =
      selectedCountry === "All" ? COUNTRY_ORDER : [selectedCountry];
    return order
      .filter((country) => groupedByCountry.has(country))
      .map((country) => ({
        country,
        jobs: groupedByCountry.get(country) ?? [],
      }));
  }, [groupedByCountry, selectedCountry]);

  const lastUpdatedLabel = useMemo(() => {
    if (!lastUpdated) return "";
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "short",
    }).format(new Date(lastUpdated));
  }, [lastUpdated]);

  return (
    <div className={styles.page}>
      <div className={styles.canvas}>
        <header className={styles.hero}>
          <div>
            <span className={styles.tag}>Active search · Visa sponsorship</span>
            <h1>Opportunities matched to {PROFILE.name}</h1>
            <p>
              {PROFILE.name} · {PROFILE.experience} experience · {PROFILE.skills}
            </p>
          </div>
          <div className={styles.actions}>
            <button
              className={styles.refresh}
              onClick={loadJobs}
              disabled={status === "loading"}
            >
              {status === "loading" ? "Refreshing…" : "Refresh results"}
            </button>
            <a
              className={styles.portfolio}
              href={PROFILE.portfolio}
              target="_blank"
              rel="noopener noreferrer"
            >
              View portfolio
            </a>
          </div>
        </header>

        <section className={styles.filters}>
          <div className={styles.filterLabel}>Filter by country</div>
          <div className={styles.filterChips}>
            <button
              className={`${styles.chip} ${
                selectedCountry === "All" ? styles.chipActive : ""
              }`}
              onClick={() => setSelectedCountry("All")}
            >
              All ({jobs.length})
            </button>
            {COUNTRY_ORDER.map((country) => (
              <button
                key={country}
                className={`${styles.chip} ${
                  selectedCountry === country ? styles.chipActive : ""
                }`}
                onClick={() => setSelectedCountry(country)}
              >
                {country} (
                {jobs.filter((job) => job.country === country).length})
              </button>
            ))}
          </div>
          {lastUpdatedLabel ? (
            <p className={styles.timestamp}>Last updated · {lastUpdatedLabel}</p>
          ) : null}
        </section>

        {status === "loading" && !jobs.length ? (
          <section className={styles.state}>
            <div className={styles.spinner} aria-hidden />
            <p>Collecting live roles from LinkedIn…</p>
          </section>
        ) : null}

        {status === "error" ? (
          <section className={styles.state}>
            <p>{feedback}</p>
          </section>
        ) : null}

        {status === "ready" && !filteredJobs.length ? (
          <section className={styles.state}>
            <p>
              No matching roles right now. Try switching filters or refreshing in
              a few minutes.
            </p>
          </section>
        ) : null}

        {feedback && status === "ready" ? (
          <section className={styles.state}>
            <p>{feedback}</p>
          </section>
        ) : null}

        <section className={styles.columns}>
          {sortedCountryBuckets.map(({ country, jobs: bucket }) => (
            <div key={country} className={styles.countryColumn}>
              <h2>{country}</h2>
              <div className={styles.jobs}>
                {bucket.map((job) => (
                  <article key={job.id} className={styles.jobCard}>
                    <header className={styles.jobHeader}>
                      <div>
                        <a
                          href={job.applyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {job.title}
                        </a>
                        <p className={styles.company}>{job.company}</p>
                      </div>
                      <div className={styles.meta}>
                        <span>{job.location}</span>
                        {job.listedAt ? (
                          <span>
                            Posted {" "}
                            {new Intl.RelativeTimeFormat("en", {
                              numeric: "auto",
                            }).format(
                              Math.round(
                                (new Date(job.listedAt).getTime() -
                                  Date.now()) /
                                  (1000 * 60 * 60 * 24)
                              ),
                              "day"
                            )}
                          </span>
                        ) : null}
                      </div>
                    </header>
                    <div className={styles.pills}>
                      <span className={styles.pill}>
                        Visa sponsorship: {job.visaMentioned}
                      </span>
                      <span className={styles.pill}>{job.jobType}</span>
                      {job.skillSignals.slice(0, 2).map((signal) => (
                        <span key={signal} className={styles.pillMuted}>
                          {signal}
                        </span>
                      ))}
                    </div>
                    <p className={styles.matchReason}>{job.matchReason}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
