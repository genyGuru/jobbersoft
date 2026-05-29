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

export function formatApplicantCount(count: number): string {
  if (count === 0) return "No applicants yet";
  return count === 1 ? "1 applicant" : `${count.toLocaleString()} applicants`;
}

export function formatViewCount(count: number): string {
  return count === 1 ? "1 view" : `${count.toLocaleString()} views`;
}

export function formatJobListStats(options: {
  publishedAt: Date | null;
  closesAt: Date | null;
  applicationCount: number;
  viewCount: number;
  now?: Date;
}): string[] {
  const now = options.now ?? new Date();
  const parts: string[] = [];

  if (options.publishedAt) {
    parts.push(formatRelativePostedDate(options.publishedAt, now));
  }

  parts.push(formatApplicantCount(options.applicationCount));
  parts.push(formatViewCount(options.viewCount));

  if (options.closesAt) {
    parts.push(formatClosingDate(options.closesAt, now));
  }

  return parts;
}
