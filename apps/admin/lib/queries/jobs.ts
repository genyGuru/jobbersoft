import { prisma } from "@jobbersoft/database";
import {
  buildAdminJobListWhere,
  type JobListFilters,
} from "@jobbersoft/shared/job-filters";
import {
  buildPaginationMeta,
  FIXED_PAGE_SIZE,
  type PaginationMeta,
} from "@jobbersoft/shared/pagination";

const jobListSelect = {
  id: true,
  title: true,
  status: true,
  department: true,
  location: true,
  workMode: true,
  country: true,
  employmentType: true,
  viewCount: true,
  closesAt: true,
  publishedAt: true,
  updatedAt: true,
  _count: { select: { applications: true } },
} as const;

export type AdminJobListItem = {
  id: string;
  title: string;
  status: string;
  department: string;
  location: string;
  workMode: string | null;
  country: string | null;
  employmentType: string | null;
  viewCount: number;
  closesAt: Date | null;
  publishedAt: Date | null;
  updatedAt: Date;
  _count: { applications: number };
};

export async function listJobs(page: number, filters: JobListFilters = {}) {
  const where = buildAdminJobListWhere(filters);
  const total = await prisma.job.count({ where });
  const pagination = buildPaginationMeta(page, FIXED_PAGE_SIZE, total);
  const skip = (pagination.page - 1) * FIXED_PAGE_SIZE;

  const items = await prisma.job.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    skip,
    take: FIXED_PAGE_SIZE,
    select: jobListSelect,
  });

  return { items, pagination };
}

export async function getAdminJobFilterOptions() {
  const departments = await prisma.job.findMany({
    select: { department: true },
    distinct: ["department"],
    orderBy: { department: "asc" },
  });

  return {
    departments: departments.map((row) => row.department),
  };
}

export type { PaginationMeta };
