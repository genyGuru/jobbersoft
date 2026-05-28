import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@jobbersoft.com" },
    update: { passwordHash, name: "Jobbersoft Admin", role: "ADMIN" },
    create: {
      email: "admin@jobbersoft.com",
      name: "Jobbersoft Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  const jobs = [
    {
      slug: "senior-software-engineer",
      title: "Senior Software Engineer",
      department: "Engineering",
      location: "Remote",
      employmentType: "FULL_TIME",
      status: "OPEN",
      publishedAt: new Date(),
      descriptionMd: `## About the role

We're looking for a Senior Software Engineer to help build Jobbersoft's careers platform and internal tools.

## What you'll do

- Design and ship features in our Next.js monorepo
- Collaborate with product on candidate and recruiter experiences
- Improve reliability, performance, and developer experience

## What we're looking for

- 5+ years building web applications
- Strong TypeScript and React experience
- Comfort with SQL and API design`,
    },
    {
      slug: "product-designer",
      title: "Product Designer",
      department: "Design",
      location: "New York, NY (Hybrid)",
      employmentType: "FULL_TIME",
      status: "OPEN",
      publishedAt: new Date(),
      descriptionMd: `## About the role

Shape intuitive hiring experiences for candidates and recruiters.

## Responsibilities

- End-to-end UX for careers and admin flows
- Partner with engineering on accessible, polished UI
- Maintain and evolve our design system`,
    },
    {
      slug: "engineering-intern",
      title: "Engineering Intern",
      department: "Engineering",
      location: "Remote",
      employmentType: "INTERNSHIP",
      status: "DRAFT",
      descriptionMd: `## Summer internship

Join our engineering team for a hands-on internship building real product features.`,
    },
  ];

  for (const job of jobs) {
    await prisma.job.upsert({
      where: { slug: job.slug },
      update: { ...job, createdById: admin.id },
      create: { ...job, createdById: admin.id },
    });
  }

  console.log("Seed complete:");
  console.log("  Admin: admin@jobbersoft.com / admin123");
  console.log("  Jobs: 2 open, 1 draft");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
