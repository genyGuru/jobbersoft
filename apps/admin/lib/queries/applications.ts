import { prisma } from "@jobbersoft/database";
import {
  buildPaginationMeta,
  FIXED_PAGE_SIZE,
  type PaginationMeta,
} from "@jobbersoft/shared/pagination";

export async function listApplications(page: number) {
  const where = {};
  const total = await prisma.application.count({ where });
  const pagination = buildPaginationMeta(page, FIXED_PAGE_SIZE, total);
  const skip = (pagination.page - 1) * FIXED_PAGE_SIZE;

  const items = await prisma.application.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: FIXED_PAGE_SIZE,
    include: { job: { select: { title: true } } },
  });

  return { items, pagination };
}

export type { PaginationMeta };
