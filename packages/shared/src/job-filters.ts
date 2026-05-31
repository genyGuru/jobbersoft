import type { Prisma } from "@prisma/client";
import {
  EMPLOYMENT_TYPES,
  JOB_COUNTRIES,
  JOB_STATUSES,
  WORK_MODES,
  type EmploymentType,
  type JobCountry,
  type JobStatus,
  type WorkMode,
} from "./constants";

export type JobListFilters = {
  q?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  country?: JobCountry;
  department?: string;
  status?: JobStatus;
};

function firstParam(raw: Record<string, string | string[] | undefined>, key: string): string | undefined {
  const value = raw[key];
  const str = Array.isArray(value) ? value[0] : value;
  const trimmed = str?.trim();
  return trimmed || undefined;
}

export function parseJobListFilters(
  raw: Record<string, string | string[] | undefined>,
): JobListFilters {
  const filters: JobListFilters = {};

  const q = firstParam(raw, "q");
  if (q) filters.q = q.slice(0, 100);

  const workMode = firstParam(raw, "workMode");
  if (workMode && WORK_MODES.includes(workMode as WorkMode)) {
    filters.workMode = workMode as WorkMode;
  }

  const employmentType = firstParam(raw, "employmentType");
  if (employmentType && EMPLOYMENT_TYPES.includes(employmentType as EmploymentType)) {
    filters.employmentType = employmentType as EmploymentType;
  }

  const country = firstParam(raw, "country");
  if (country && JOB_COUNTRIES.includes(country as JobCountry)) {
    filters.country = country as JobCountry;
  }

  const department = firstParam(raw, "department");
  if (department) filters.department = department.slice(0, 100);

  const status = firstParam(raw, "status");
  if (status && JOB_STATUSES.includes(status as JobStatus)) {
    filters.status = status as JobStatus;
  }

  return filters;
}

export function jobListFiltersToQueryParams(
  filters: JobListFilters,
): Record<string, string | undefined> {
  return {
    q: filters.q,
    workMode: filters.workMode,
    employmentType: filters.employmentType,
    country: filters.country,
    department: filters.department,
    status: filters.status,
  };
}

export function hasActiveJobListFilters(filters: JobListFilters): boolean {
  return Boolean(
    filters.q ||
      filters.workMode ||
      filters.employmentType ||
      filters.country ||
      filters.department ||
      filters.status,
  );
}

export function buildOpenJobBaseWhere(now = new Date()): Prisma.JobWhereInput {
  return {
    status: "OPEN",
    OR: [{ closesAt: { equals: null } }, { closesAt: { gt: now } }],
  };
}

function applyJobListFilterConditions(filters: JobListFilters): Prisma.JobWhereInput[] {
  const and: Prisma.JobWhereInput[] = [];

  if (filters.q) {
    and.push({
      OR: [
        { title: { contains: filters.q } },
        { department: { contains: filters.q } },
        { location: { contains: filters.q } },
      ],
    });
  }

  if (filters.workMode) {
    and.push({ workMode: filters.workMode });
  }

  if (filters.employmentType) {
    and.push({ employmentType: filters.employmentType });
  }

  if (filters.country) {
    and.push({
      OR: [
        { country: filters.country },
        { locationsJson: { contains: `"countryCode":"${filters.country}"` } },
      ],
    });
  }

  if (filters.department) {
    and.push({ department: filters.department });
  }

  if (filters.status) {
    and.push({ status: filters.status });
  }

  return and;
}

function mergeWhere(
  base: Prisma.JobWhereInput,
  conditions: Prisma.JobWhereInput[],
): Prisma.JobWhereInput {
  if (conditions.length === 0) return base;

  const baseAnd = base.AND
    ? Array.isArray(base.AND)
      ? base.AND
      : [base.AND]
    : [];

  return {
    ...base,
    AND: [...baseAnd, ...conditions],
  };
}

export function buildAdminJobListWhere(filters: JobListFilters): Prisma.JobWhereInput {
  return mergeWhere({}, applyJobListFilterConditions(filters));
}

export function buildOpenJobListWhere(
  filters: JobListFilters,
  now = new Date(),
): Prisma.JobWhereInput {
  const { status: _status, ...publicFilters } = filters;
  return mergeWhere(buildOpenJobBaseWhere(now), applyJobListFilterConditions(publicFilters));
}

export function locationMetaFromSeed(location: string): {
  workMode: WorkMode | null;
  country: JobCountry | null;
} {
  const lower = location.toLowerCase();

  if (location === "Remote") {
    return { workMode: "REMOTE", country: null };
  }

  if (lower.includes("hybrid")) {
    if (lower.includes("uk")) return { workMode: "HYBRID", country: "UK" };
    if (lower.includes("on")) return { workMode: "HYBRID", country: "CA" };
    return { workMode: "HYBRID", country: "US" };
  }

  if (lower.includes("remote")) {
    if (lower.includes("uk")) return { workMode: "REMOTE", country: "UK" };
    if (lower.includes("germany")) return { workMode: "REMOTE", country: "DE" };
    return { workMode: "REMOTE", country: "US" };
  }

  if (lower.includes("uk")) return { workMode: "ONSITE", country: "UK" };
  if (lower.includes("germany")) return { workMode: "ONSITE", country: "DE" };
  if (lower.includes("toronto") || lower.includes("on")) {
    return { workMode: "ONSITE", country: "CA" };
  }

  return { workMode: "ONSITE", country: "US" };
}
