export function formatRelativePostedDate(date: Date, now = new Date()): string {
  const ms = now.getTime() - date.getTime();
  const days = Math.floor(ms / 86_400_000);

  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted 1 day ago";
  if (days < 7) return `Posted ${days} days ago`;

  const weeks = Math.floor(days / 7);
  if (days < 30) {
    return weeks === 1 ? "Posted 1 week ago" : `Posted ${weeks} weeks ago`;
  }

  return `Posted ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

export function formatClosingDate(date: Date, now = new Date()): string {
  const ms = date.getTime() - now.getTime();
  const days = Math.ceil(ms / 86_400_000);

  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  if (days <= 14) return `Closes in ${days} days`;

  return `Closes ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

/** Show closing date on public listings only when the posting ends in 1–2 days. */
export function shouldShowPublicClosingDate(closesAt: Date, now = new Date()): boolean {
  const days = Math.ceil((closesAt.getTime() - now.getTime()) / 86_400_000);
  return days >= 1 && days <= 2;
}

/** Exact counts — admin dashboards only. */
export function formatApplicantCount(count: number): string {
  if (count === 0) return "No applicants yet";
  return count === 1 ? "1 applicant" : `${count.toLocaleString()} applicants`;
}

export function formatViewCount(count: number): string {
  return count === 1 ? "1 view" : `${count.toLocaleString()} views`;
}

/** LinkedIn-style applicant label for public job listings (no exact counts). */
export function formatApplicantCountPublic(count: number): string {
  if (count === 0) return "Be an early applicant";
  if (count < 25) return "Less than 25 applicants";
  if (count < 50) return "Over 25 applicants";
  if (count < 100) return "Over 50 applicants";
  if (count < 200) return "Over 100 applicants";
  return "Over 200 applicants";
}

export function formatJobListStats(options: {
  publishedAt: Date | null;
  closesAt: Date | null;
  applicationCount: number;
  now?: Date;
}): string[] {
  const now = options.now ?? new Date();
  const parts: string[] = [];

  if (options.publishedAt) {
    parts.push(formatRelativePostedDate(options.publishedAt, now));
  }

  parts.push(formatApplicantCountPublic(options.applicationCount));

  if (options.closesAt && shouldShowPublicClosingDate(options.closesAt, now)) {
    parts.push(formatClosingDate(options.closesAt, now));
  }

  return parts;
}
