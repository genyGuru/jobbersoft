import type { Prisma } from "@prisma/client";

/** Job fields written on create/update. Kept explicit so app code does not depend on a stale generated client. */
export type JobPersistInput = {
  title: string;
  slug: string;
  department: string;
  location: string;
  locationsJson: string | null;
  languagesJson: string | null;
  country: string | null;
  workMode: string | null;
  employmentType: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  descriptionMd: string;
  status: string;
  closesAt: Date | null;
  loomVideoRequired: boolean;
  loomVideoInstructions: string | null;
  audioRecordingRequired: boolean;
  audioRecordingMaxMinutes: number | null;
  audioRecordingInstructions: string | null;
  publishedAt: Date | null;
};

export function toJobCreateInput(data: JobPersistInput): Prisma.JobUncheckedCreateInput {
  return data as unknown as Prisma.JobUncheckedCreateInput;
}

export function toJobUpdateInput(data: JobPersistInput): Prisma.JobUncheckedUpdateInput {
  return data as unknown as Prisma.JobUncheckedUpdateInput;
}
