import { formatJobListStats } from "@jobbersoft/shared/job-list";

type JobListStatsProps = {
  publishedAt: Date | null;
  closesAt: Date | null;
  applicationCount: number;
  viewCount: number;
};

export function JobListStats({
  publishedAt,
  closesAt,
  applicationCount,
  viewCount,
}: JobListStatsProps) {
  const stats = formatJobListStats({
    publishedAt,
    closesAt,
    applicationCount,
    viewCount,
  });

  return <p className="text-sm text-slate-500">{stats.join(" · ")}</p>;
}
