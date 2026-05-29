import { prisma } from "@jobbersoft/database";

export async function getOpenJobs() {
  return prisma.job.findMany({
    where: { status: "OPEN" },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      department: true,
      location: true,
      employmentType: true,
      publishedAt: true,
    },
  });
}

export async function getOpenJobBySlug(slug: string) {
  return prisma.job.findFirst({
    where: { slug, status: "OPEN" },
    include: {
      questions: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, label: true, type: true, required: true, options: true },
      },
    },
  });
}

export async function getJobBySlug(slug: string) {
  return prisma.job.findUnique({ where: { slug } });
}
