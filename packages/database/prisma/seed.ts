import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ABOUT_PAGE_SLUG, DEFAULT_ABOUT_PAGE_CONTENT } from "../../shared/src/about-page";
import { HOME_PAGE_SLUG, DEFAULT_HOME_PAGE_CONTENT } from "../../shared/src/home-page";

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function locationMeta(location: string): { workMode: string | null; country: string | null } {
  const lower = location.toLowerCase();
  if (location === "Remote") return { workMode: "REMOTE", country: null };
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

const departments = [
  "Engineering",
  "Design",
  "Product",
  "Marketing",
  "Sales",
  "Customer Success",
  "Operations",
  "Finance",
  "Legal",
  "People",
] as const;

const locations = [
  "Remote",
  "New York, NY (Hybrid)",
  "San Francisco, CA (Hybrid)",
  "Austin, TX",
  "Chicago, IL",
  "London, UK (Remote)",
  "Toronto, ON (Hybrid)",
  "Berlin, Germany (Remote)",
] as const;

const employmentTypes = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
] as const;

const statuses = ["OPEN", "OPEN", "OPEN", "DRAFT", "CLOSED"] as const;

const roleTemplates: Record<(typeof departments)[number], string[]> = {
  Engineering: [
    "Software Engineer",
    "Senior Software Engineer",
    "Staff Engineer",
    "Frontend Engineer",
    "Backend Engineer",
    "Full Stack Engineer",
    "DevOps Engineer",
    "QA Engineer",
    "Mobile Engineer",
    "Platform Engineer",
    "Security Engineer",
    "Engineering Manager",
  ],
  Design: ["Product Designer", "Senior Product Designer", "UX Researcher", "Visual Designer"],
  Product: ["Product Manager", "Senior Product Manager", "Technical Program Manager"],
  Marketing: ["Content Marketing Manager", "Growth Marketer", "Brand Designer"],
  Sales: ["Account Executive", "Sales Development Representative", "Sales Engineer"],
  "Customer Success": ["Customer Success Manager", "Implementation Specialist", "Support Engineer"],
  Operations: ["Operations Coordinator", "Business Operations Manager"],
  Finance: ["Financial Analyst", "Accounting Specialist"],
  Legal: ["Counsel", "Compliance Analyst"],
  People: ["Recruiter", "People Operations Specialist", "HR Coordinator"],
};

function buildDescription(title: string, department: string, location: string): string {
  return `## About the role

Join Jobbersoft as a **${title}** on our ${department} team.

## Location

${location}

## What you'll do

- Contribute to our careers platform and hiring products
- Collaborate across teams to deliver excellent candidate and recruiter experiences
- Help shape how Jobbersoft scales its team and culture

## What we're looking for

- Relevant experience in ${department.toLowerCase()}
- Strong communication and ownership
- Passion for building thoughtful, user-friendly software`;
}

type SeedQuestion = {
  label: string;
  type: "TEXT" | "TEXTAREA" | "YES_NO" | "SELECT" | "MULTI_SELECT";
  required: boolean;
  options?: string[];
};

function questionsForRole(title: string, department: string): SeedQuestion[] {
  const common: SeedQuestion[] = [
    {
      label: "Are you legally authorized to work in your location of residence?",
      type: "YES_NO",
      required: true,
    },
    {
      label: "Preferred work arrangement",
      type: "SELECT",
      required: true,
      options: ["Remote", "Hybrid", "On-site"],
    },
  ];

  if (department === "Engineering") {
    return [
      ...common,
      {
        label: "Which areas are you strongest in? (select all that apply)",
        type: "MULTI_SELECT",
        required: true,
        options: ["Frontend", "Backend", "Mobile", "DevOps", "Data"],
      },
      {
        label: "Describe a technical project you're proud of.",
        type: "TEXTAREA",
        required: true,
      },
    ];
  }

  if (department === "Sales" || department === "Customer Success") {
    return [
      ...common,
      {
        label: "Years of client-facing experience",
        type: "SELECT",
        required: true,
        options: ["0-1", "2-4", "5+"],
      },
    ];
  }

  if (title.toLowerCase().includes("intern")) {
    return [
      ...common,
      {
        label: "What is your expected graduation date?",
        type: "TEXT",
        required: true,
      },
    ];
  }

  return common;
}

function generateJobs() {
  const jobs: Array<{
    slug: string;
    title: string;
    department: string;
    location: string;
    workMode: string | null;
    country: string | null;
    employmentType: string | null;
    salaryMin: number | null;
    salaryMax: number | null;
    salaryCurrency: string | null;
    status: string;
    viewCount: number;
    closesAt: Date | null;
    publishedAt: Date | null;
    descriptionMd: string;
    questions: SeedQuestion[];
  }> = [];

  const usedSlugs = new Set<string>();
  let index = 0;

  while (jobs.length < 30) {
    const department = departments[index % departments.length];
    const roles = roleTemplates[department];
    const title = roles[index % roles.length];
    const location = locations[index % locations.length];
    const { workMode, country } = locationMeta(location);
    const employmentType = title.toLowerCase().includes("intern")
      ? "INTERNSHIP"
      : index % 5 === 0
        ? null
        : employmentTypes[index % employmentTypes.length];

    const salaryBands = [
      { min: 90000, max: 130000, currency: "USD" },
      { min: 70000, max: 95000, currency: "USD" },
      { min: 55000, max: 75000, currency: "GBP" },
      { min: 80000, max: 110000, currency: "EUR" },
    ];
    const salary =
      index % 4 === 0
        ? { salaryMin: null, salaryMax: null, salaryCurrency: null }
        : (() => {
            const band = salaryBands[index % salaryBands.length];
            return {
              salaryMin: band.min,
              salaryMax: band.max,
              salaryCurrency: band.currency,
            };
          })();

    const status = statuses[index % statuses.length];

    let baseSlug = slugify(title);
    if (index > 0 && usedSlugs.has(baseSlug)) {
      baseSlug = `${baseSlug}-${index + 1}`;
    }
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    jobs.push({
      slug,
      title,
      department,
      location,
      workMode,
      country,
      employmentType,
      ...salary,
      status,
      viewCount: status === "OPEN" ? 40 + index * 17 : index * 3,
      closesAt:
        status === "OPEN"
          ? new Date(Date.now() + (7 + (index % 21)) * 86_400_000)
          : status === "CLOSED"
            ? new Date(Date.now() - (3 + (index % 10)) * 86_400_000)
            : null,
      publishedAt: status === "OPEN" ? new Date(Date.now() - index * 86400000) : null,
      descriptionMd: buildDescription(title, department, location),
      questions: index % 3 === 0 ? questionsForRole(title, department) : [],
    });

    index++;
  }

  return jobs;
}

async function main() {
  console.log("Resetting database…");

  await prisma.application.deleteMany();
  await prisma.jobQuestion.deleteMany();
  await prisma.job.deleteMany();
  await prisma.siteContent.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@jobbersoft.com",
      name: "Jobbersoft Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  const jobs = generateJobs();

  for (const job of jobs) {
    await prisma.job.create({
      data: {
        slug: job.slug,
        title: job.title,
        department: job.department,
        location: job.location,
        workMode: job.workMode,
        country: job.country,
        employmentType: job.employmentType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryCurrency: job.salaryCurrency,
        descriptionMd: job.descriptionMd,
        status: job.status,
        viewCount: job.viewCount,
        closesAt: job.closesAt,
        publishedAt: job.publishedAt,
        createdById: admin.id,
        questions: {
          create: job.questions.map((q, sortOrder) => ({
            sortOrder,
            label: q.label,
            type: q.type,
            required: q.required,
            options: JSON.stringify(q.options ?? []),
          })),
        },
      },
    });
  }

  const openCount = jobs.filter((j) => j.status === "OPEN").length;
  const draftCount = jobs.filter((j) => j.status === "DRAFT").length;
  const closedCount = jobs.filter((j) => j.status === "CLOSED").length;
  const withQuestions = jobs.filter((j) => j.questions.length > 0).length;

  await prisma.siteContent.upsert({
    where: { slug: ABOUT_PAGE_SLUG },
    create: {
      slug: ABOUT_PAGE_SLUG,
      contentJson: JSON.stringify(DEFAULT_ABOUT_PAGE_CONTENT),
    },
    update: {
      contentJson: JSON.stringify(DEFAULT_ABOUT_PAGE_CONTENT),
    },
  });

  await prisma.siteContent.upsert({
    where: { slug: HOME_PAGE_SLUG },
    create: {
      slug: HOME_PAGE_SLUG,
      contentJson: JSON.stringify(DEFAULT_HOME_PAGE_CONTENT),
    },
    update: {
      contentJson: JSON.stringify(DEFAULT_HOME_PAGE_CONTENT),
    },
  });

  console.log("Seed complete:");
  console.log("  Admin: admin@jobbersoft.com / admin123");
  console.log(`  Jobs: ${jobs.length} total (${openCount} open, ${draftCount} draft, ${closedCount} closed)`);
  console.log(`  Jobs with custom questions: ${withQuestions}`);
  console.log("  About us page: seeded");
  console.log("  Home page: seeded");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
