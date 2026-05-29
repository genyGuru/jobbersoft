import { parseJobListFilters, jobListFiltersToQueryParams } from "@jobbersoft/shared/job-filters";
import { parsePaginationParams } from "@jobbersoft/shared/pagination";
import { ListPagination } from "@/components/list-pagination";
import { JobListCard } from "@/components/job-list-card";
import { JobListFiltersBar } from "@/components/job-list-filters";
import { getOpenJobFilterOptions, listOpenJobs } from "@/lib/jobs";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CareersPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = parseJobListFilters(params);
  const { page } = parsePaginationParams(params);
  const [{ items: jobs, pagination }, filterOptions] = await Promise.all([
    listOpenJobs(page, filters),
    getOpenJobFilterOptions(),
  ]);

  const paginationParams = jobListFiltersToQueryParams(filters);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Find a job</h1>
        <p className="mt-2 text-slate-600">
          Search and filter open roles by work mode, job type, country, and department.
        </p>
      </div>

      <JobListFiltersBar
        filters={filters}
        departments={filterOptions.departments}
        total={pagination.total}
      />

      {jobs.length === 0 ? (
        <p className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">
          No jobs match your search. Try adjusting your filters.
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="space-y-3">
            {jobs.map((job) => (
              <JobListCard key={job.id} job={job} />
            ))}
          </div>
          <ListPagination
            basePath="/careers"
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            params={paginationParams}
          />
        </div>
      )}
    </div>
  );
}
