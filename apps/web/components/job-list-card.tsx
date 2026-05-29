import Link from "next/link";
import { formatJobListStats } from "@jobbersoft/shared/job-list";
import { JobMeta } from "@/components/job-meta";
import type { OpenJobListItem } from "@/lib/jobs";

type JobListCardProps = {
  job: OpenJobListItem;
};

export function JobListCard({ job }: JobListCardProps) {
  const stats = formatJobListStats({
    publishedAt: job.publishedAt,
    closesAt: job.closesAt,
    applicationCount: job._count.applications,
    viewCount: job.viewCount,
  });

  return (
    <Link
      href={`/careers/${job.slug}`}
      className="group block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-slate-900 transition group-hover:text-brand-700 sm:text-xl">
            {job.title}
          </h2>
          <div className="mt-1.5">
            <JobMeta
              department={job.department}
              location={job.location}
              workMode={job.workMode}
              country={job.country}
              employmentType={job.employmentType}
              salaryMin={job.salaryMin}
              salaryMax={job.salaryMax}
              salaryCurrency={job.salaryCurrency}
            />
          </div>
          <p className="mt-3 text-sm text-slate-500">{stats.join(" · ")}</p>
        </div>
        <span className="hidden shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 sm:inline">
          View job
        </span>
      </div>
    </Link>
  );
}
