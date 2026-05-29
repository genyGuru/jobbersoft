"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useTransition } from "react";
import {
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  JOB_COUNTRIES,
  JOB_COUNTRY_LABELS,
  JOB_STATUSES,
  JOB_STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
  type EmploymentType,
  type JobCountry,
  type JobStatus,
  type WorkMode,
} from "@jobbersoft/shared/constants";
import {
  hasActiveJobListFilters,
  jobListFiltersToQueryParams,
  type JobListFilters,
} from "@jobbersoft/shared/job-filters";

type AdminJobListFiltersProps = {
  filters: JobListFilters;
  departments: string[];
  total: number;
};

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500";

export function AdminJobListFiltersBar({
  filters,
  departments,
  total,
}: AdminJobListFiltersProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const hasFilters = hasActiveJobListFilters(filters);

  function navigate(params: Record<string, string | undefined>) {
    const query = jobListFiltersToQueryParams(params);
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value) search.set(key, value);
    }
    const qs = search.toString();
    startTransition(() => {
      router.push(qs ? `/jobs?${qs}` : "/jobs");
    });
  }

  function applyFromForm(form: HTMLFormElement) {
    const data = new FormData(form);
    navigate({
      q: String(data.get("q") ?? "").trim() || undefined,
      status: String(data.get("status") ?? "") || undefined,
      workMode: String(data.get("workMode") ?? "") || undefined,
      employmentType: String(data.get("employmentType") ?? "") || undefined,
      country: String(data.get("country") ?? "") || undefined,
      department: String(data.get("department") ?? "") || undefined,
    });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    applyFromForm(e.currentTarget);
  }

  function onSelectChange(e: FormEvent<HTMLSelectElement>) {
    const form = e.currentTarget.form;
    if (form) applyFromForm(form);
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-job-search" className="sr-only">
            Search jobs
          </label>
          <div className="flex gap-2">
            <input
              id="admin-job-search"
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              placeholder="Search by title, department, or location…"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            <button
              type="submit"
              disabled={pending}
              className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {pending ? "…" : "Search"}
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <FilterSelect
            id="status"
            name="status"
            label="Status"
            defaultValue={filters.status ?? ""}
            onChange={onSelectChange}
            options={[
              { value: "", label: "All statuses" },
              ...JOB_STATUSES.map((status) => ({
                value: status,
                label: JOB_STATUS_LABELS[status as JobStatus],
              })),
            ]}
          />
          <FilterSelect
            id="workMode"
            name="workMode"
            label="Work mode"
            defaultValue={filters.workMode ?? ""}
            onChange={onSelectChange}
            options={[
              { value: "", label: "All modes" },
              ...WORK_MODES.map((mode) => ({
                value: mode,
                label: WORK_MODE_LABELS[mode as WorkMode],
              })),
            ]}
          />
          <FilterSelect
            id="employmentType"
            name="employmentType"
            label="Job type"
            defaultValue={filters.employmentType ?? ""}
            onChange={onSelectChange}
            options={[
              { value: "", label: "All types" },
              ...EMPLOYMENT_TYPES.map((type) => ({
                value: type,
                label: EMPLOYMENT_TYPE_LABELS[type as EmploymentType],
              })),
            ]}
          />
          <FilterSelect
            id="country"
            name="country"
            label="Country"
            defaultValue={filters.country ?? ""}
            onChange={onSelectChange}
            options={[
              { value: "", label: "All countries" },
              ...JOB_COUNTRIES.map((code) => ({
                value: code,
                label: JOB_COUNTRY_LABELS[code as JobCountry],
              })),
            ]}
          />
          <FilterSelect
            id="department"
            name="department"
            label="Department"
            defaultValue={filters.department ?? ""}
            onChange={onSelectChange}
            options={[
              { value: "", label: "All departments" },
              ...departments.map((dept) => ({ value: dept, label: dept })),
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <p className="text-sm text-slate-600">
            {total === 0
              ? "No jobs match your filters"
              : `${total.toLocaleString()} ${total === 1 ? "job" : "jobs"} found`}
          </p>
          {hasFilters && (
            <Link href="/jobs" className="text-sm font-medium text-brand-600 hover:underline">
              Clear all filters
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}

function FilterSelect({
  id,
  name,
  label,
  defaultValue,
  options,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  defaultValue: string;
  options: { value: string; label: string }[];
  onChange?: (e: FormEvent<HTMLSelectElement>) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600">
        {label}
      </label>
      <select
        id={id}
        name={name}
        defaultValue={defaultValue}
        onChange={onChange}
        className={`mt-1 ${selectClass}`}
      >
        {options.map((opt) => (
          <option key={opt.value || "all"} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
