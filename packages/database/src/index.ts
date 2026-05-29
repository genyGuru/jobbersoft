import { Prisma, PrismaClient } from "@prisma/client";
import type { JobQuestion } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function jobQuestionHasOptionsField(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "JobQuestion")
    ?.fields.some((field) => field.name === "options") ?? false;
}

function applicationHasAnswersField(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Application")
    ?.fields.some((field) => field.name === "answers") ?? false;
}

function isPrismaClientCurrent(client: PrismaClient): boolean {
  return (
    "jobQuestion" in client &&
    jobQuestionHasOptionsField() &&
    applicationHasAnswersField()
  );
}

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function getPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;

  // After schema changes, Next.js dev may keep an old client in globalThis.
  if (cached && isPrismaClientCurrent(cached)) {
    return cached;
  }

  if (cached) {
    void cached.$disconnect().catch(() => {});
  }

  const client = createPrismaClient();

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }

  return client;
}

export const prisma = getPrismaClient();

export type CreateApplicationInput = {
  jobId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  linkedinUrl: string | null;
  coverLetter: string | null;
  answers: string;
  resumePath: string;
};

export function createApplication(input: CreateApplicationInput) {
  return prisma.application.create({
    data: input as Prisma.ApplicationUncheckedCreateInput,
  });
}

type PrismaWithJobQuestion = PrismaClient & {
  jobQuestion: {
    findMany(args: {
      where: { jobId: string };
      orderBy: { sortOrder: "asc" };
    }): Promise<JobQuestion[]>;
  };
};

export function listJobQuestions(jobId: string): Promise<JobQuestion[]> {
  return (prisma as PrismaWithJobQuestion).jobQuestion.findMany({
    where: { jobId },
    orderBy: { sortOrder: "asc" },
  });
}

export { Prisma, PrismaClient };
export type { User, Job, JobQuestion, Application } from "@prisma/client";
