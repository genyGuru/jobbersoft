import { Prisma, PrismaClient } from "@prisma/client";
import type { JobQuestion } from "@prisma/client";

/** Bump when Prisma schema changes so dev HMR does not keep an outdated client. */
const PRISMA_SCHEMA_VERSION = "20250530-audio-instructions";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaSchemaVersion?: string;
};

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

function jobHasSalaryFields(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Job")
    ?.fields.some((field) => field.name === "salaryMin") ?? false;
}

function jobHasStatsFields(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Job")
    ?.fields.some((field) => field.name === "viewCount") ?? false;
}

function jobHasFilterFields(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Job")
    ?.fields.some((field) => field.name === "workMode") ?? false;
}

function jobHasLoomFields(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Job")
    ?.fields.some((field) => field.name === "loomVideoRequired") ?? false;
}

function applicationHasLoomField(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Application")
    ?.fields.some((field) => field.name === "loomVideoUrl") ?? false;
}

function jobHasAudioFields(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Job")
    ?.fields.some((field) => field.name === "audioRecordingRequired") ?? false;
}

function applicationHasAudioField(): boolean {
  return Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Application")
    ?.fields.some((field) => field.name === "audioRecordingPath") ?? false;
}

function isPrismaClientCurrent(client: PrismaClient): boolean {
  return (
    "jobQuestion" in client &&
    jobQuestionHasOptionsField() &&
    applicationHasAnswersField() &&
    jobHasSalaryFields() &&
    jobHasStatsFields() &&
    jobHasFilterFields() &&
    jobHasLoomFields() &&
    applicationHasLoomField() &&
    jobHasAudioFields() &&
    applicationHasAudioField()
  );
}

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function getPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;
  const cacheValid =
    cached &&
    globalForPrisma.prismaSchemaVersion === PRISMA_SCHEMA_VERSION &&
    isPrismaClientCurrent(cached);

  if (cacheValid) {
    return cached;
  }

  if (cached) {
    void cached.$disconnect().catch(() => {});
  }

  const client = createPrismaClient();

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaSchemaVersion = PRISMA_SCHEMA_VERSION;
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
  loomVideoUrl: string | null;
  audioRecordingPath: string | null;
  answers: string;
  resumePath: string;
};

export function createApplication(input: CreateApplicationInput) {
  return prisma.application.create({
    data: input as Prisma.ApplicationUncheckedCreateInput,
  });
}

export function updateApplicationStoragePaths(
  id: string,
  paths: { resumePath?: string; audioRecordingPath?: string },
) {
  return prisma.application.update({
    where: { id },
    data: paths as Prisma.ApplicationUncheckedUpdateInput,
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

export function incrementJobViewCount(jobId: string) {
  return prisma.job.update({
    where: { id: jobId },
    data: { viewCount: { increment: 1 } },
  });
}

export { Prisma, PrismaClient };
export type { User, Job, JobQuestion, Application } from "@prisma/client";
