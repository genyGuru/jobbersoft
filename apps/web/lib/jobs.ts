import { prisma, incrementJobViewCount } from "@jobbersoft/database";
import type { Prisma } from "@prisma/client";
import {
  buildOpenJobBaseWhere,
  buildOpenJobListWhere,
  type JobListFilters,
} from "@jobbersoft/shared/job-filters";
import { buildPaginationMeta, FIXED_PAGE_SIZE } from "@jobbersoft/shared/pagination";

const jobDetailSelect = {
  id: true,
  slug: true,
  title: true,
  department: true,
  location: true,
  languagesJson: true,
  workMode: true,
  country: true,
  employmentType: true,
  salaryMin: true,
  salaryMax: true,
  salaryCurrency: true,
  descriptionMd: true,
  status: true,
  viewCount: true,
  closesAt: true,
  loomVideoRequired: true,
  loomVideoInstructions: true,
  audioRecordingRequired: true,
  audioRecordingMaxMinutes: true,
  audioRecordingInstructions: true,
  publishedAt: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
} as const;

const openJobListSelect = {
  id: true,
  slug: true,
  title: true,
  department: true,
  location: true,
  workMode: true,
  country: true,
  employmentType: true,
  salaryMin: true,
  salaryMax: true,
  salaryCurrency: true,
  viewCount: true,
  closesAt: true,
  publishedAt: true,
  _count: { select: { applications: true } },
} as const;

export type OpenJobListItem = Prisma.JobGetPayload<{ select: typeof openJobListSelect }>;

export async function getJobBySlug(slug: string) {
  return prisma.job.findUnique({
    where: { slug },
    select: jobDetailSelect,
  });
}

export type JobDetail = NonNullable<Awaited<ReturnType<typeof getJobBySlug>>>;

export function isJobClosed(closesAt: Date | null): boolean {
  return closesAt !== null && closesAt <= new Date();
}

export async function listOpenJobs(page: number, filters: JobListFilters = {}) {
  const where = buildOpenJobListWhere(filters);
  const total = await prisma.job.count({ where });
  const pagination = buildPaginationMeta(page, FIXED_PAGE_SIZE, total);
  const skip = (pagination.page - 1) * FIXED_PAGE_SIZE;

  const items = await prisma.job.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    skip,
    take: FIXED_PAGE_SIZE,
    select: openJobListSelect,
  });

  return { items, pagination };
}

export async function getOpenJobFilterOptions() {
  const baseWhere = buildOpenJobBaseWhere();

  const departments = await prisma.job.findMany({
    where: baseWhere,
    select: { department: true },
    distinct: ["department"],
    orderBy: { department: "asc" },
  });

  return {
    departments: departments.map((row) => row.department),
  };
}

export async function getOpenJobs(filters: JobListFilters = {}) {
  return prisma.job.findMany({
    where: buildOpenJobListWhere(filters),
    orderBy: { publishedAt: "desc" },
    select: openJobListSelect,
  });
}

export async function getOpenJobBySlug(slug: string) {
  return prisma.job.findFirst({
    where: { slug, ...buildOpenJobBaseWhere() },
    include: {
      questions: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, label: true, type: true, required: true, options: true },
      },
      _count: { select: { applications: true } },
    },
  });
}

export { incrementJobViewCount };
