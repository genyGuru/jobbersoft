import Link from "next/link";
import {
  parseJobListFilters,
  jobListFiltersToQueryParams,
} from "@jobbersoft/shared/job-filters";
import { parsePaginationParams } from "@jobbersoft/shared/pagination";
import {
  formatApplicantCount,
  formatClosingDate,
  formatViewCount,
} from "@jobbersoft/shared/job-list";
import {
  JOB_STATUS_LABELS,
  type JobStatus,
} from "@jobbersoft/shared";
import { AdminJobListFiltersBar } from "@/components/job-list-filters";
import { ListPagination } from "@/components/list-pagination";
import { getAdminJobFilterOptions, listJobs } from "@/lib/queries/jobs";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function JobsPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = parseJobListFilters(params);
  const { page } = parsePaginationParams(params);
  const [{ items: jobs, pagination }, filterOptions] = await Promise.all([
    listJobs(page, filters),
    getAdminJobFilterOptions(),
  ]);

  const paginationParams = jobListFiltersToQueryParams(filters);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          New job
        </Link>
      </div>

      <div className="mt-6 space-y-4">
        <AdminJobListFiltersBar
          filters={filters}
          departments={filterOptions.departments}
          total={pagination.total}
        />

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Views</th>
                <th className="px-4 py-3 font-medium">Applications</th>
                <th className="px-4 py-3 font-medium">Closes</th>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-3 font-medium">{job.title}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatViewCount(job.viewCount)}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatApplicantCount(job._count.applications)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {job.closesAt ? formatClosingDate(job.closesAt) : "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{job.department}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/jobs/${job.id}/edit`} className="text-brand-600 hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {jobs.length === 0 && (
            <p className="px-4 py-8 text-center text-slate-500">
              No jobs match your search. Try adjusting your filters.
            </p>
          )}
        </div>
        <ListPagination
          basePath="/jobs"
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          params={paginationParams}
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const label = JOB_STATUS_LABELS[status as JobStatus] ?? status;
  const colors =
    status === "OPEN"
      ? "bg-green-100 text-green-800"
      : status === "CLOSED"
        ? "bg-slate-100 text-slate-600"
        : "bg-amber-100 text-amber-800";

  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${colors}`}>
      {label}
    </span>
  );
}
