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
  });
}

export async function getJobBySlug(slug: string) {
  return prisma.job.findUnique({ where: { slug } });
}
