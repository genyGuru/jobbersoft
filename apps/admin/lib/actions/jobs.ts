"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma, toJobCreateInput, toJobUpdateInput, type JobPersistInput } from "@jobbersoft/database";
import {
  jobFormSchema,
  jobQuestionsSchema,
  slugify,
  slugWithSuffix,
  serializeQuestionOptions,
  deriveJobCountryFromLocations,
  formatJobLocationsDisplay,
  type JobFormInput,
  type JobQuestionInput,
} from "@jobbersoft/shared";

export type JobActionState = {
  errors?: Record<string, string>;
  message?: string;
};

async function resolveUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  const base = slugify(baseSlug) || "job";

  for (let n = 1; n < 1000; n++) {
    const candidate = slugWithSuffix(base, n);
    const existing = await prisma.job.findFirst({
      where: excludeId
        ? { slug: candidate, NOT: { id: excludeId } }
        : { slug: candidate },
    });
    if (!existing) return candidate;
  }

  throw new Error("Could not generate a unique slug");
}

function parseJobForm(formData: FormData) {
  const title = formData.get("title");
  const rawSlug = String(formData.get("slug") ?? "").trim();

  return jobFormSchema.safeParse({
    title,
    slug: rawSlug || slugify(String(title ?? "")),
    department: formData.get("department"),
    locationsJson: formData.get("locationsJson"),
    languagesJson: formData.get("languagesJson"),
    workMode: formData.get("workMode") ?? "",
    employmentType: formData.get("employmentType") ?? "",
    salaryMin: formData.get("salaryMin"),
    salaryMax: formData.get("salaryMax"),
    salaryCurrency: formData.get("salaryCurrency"),
    descriptionMd: formData.get("descriptionMd"),
    status: formData.get("status"),
    loomVideoRequired: formData.get("loomVideoRequired"),
    loomVideoInstructions: formData.get("loomVideoInstructions") ?? "",
    audioRecordingRequired: formData.get("audioRecordingRequired"),
    audioRecordingMaxMinutes: formData.get("audioRecordingMaxMinutes") ?? "",
    audioRecordingInstructions: formData.get("audioRecordingInstructions") ?? "",
    closesAt: formData.get("closesAt") ?? "",
  });
}

function normalizeRecordingFields(data: {
  loomVideoRequired: boolean;
  loomVideoInstructions: string | null;
  audioRecordingRequired: boolean;
  audioRecordingMaxMinutes: 1 | 2 | 3 | null;
  audioRecordingInstructions: string | null;
}): {
  loomVideoRequired: boolean;
  loomVideoInstructions: string | null;
  audioRecordingRequired: boolean;
  audioRecordingMaxMinutes: 1 | 2 | 3 | null;
  audioRecordingInstructions: string | null;
} {
  if (data.loomVideoRequired) {
    return {
      loomVideoRequired: true,
      loomVideoInstructions: data.loomVideoInstructions,
      audioRecordingRequired: false,
      audioRecordingMaxMinutes: null,
      audioRecordingInstructions: null,
    };
  }
  if (data.audioRecordingRequired) {
    return {
      loomVideoRequired: false,
      loomVideoInstructions: null,
      audioRecordingRequired: true,
      audioRecordingMaxMinutes: data.audioRecordingMaxMinutes,
      audioRecordingInstructions: data.audioRecordingInstructions,
    };
  }
  return {
    loomVideoRequired: false,
    loomVideoInstructions: null,
    audioRecordingRequired: false,
    audioRecordingMaxMinutes: null,
    audioRecordingInstructions: null,
  };
}

function buildJobPersistData(
  data: JobFormInput,
  slug: string,
  locationFields: {
    location: string;
    locationsJson: string;
    country: ReturnType<typeof deriveJobCountryFromLocations>;
  },
  recordingFields: ReturnType<typeof normalizeRecordingFields>,
  publishedAt: Date | null,
): JobPersistInput {
  return {
    title: data.title,
    slug,
    department: data.department,
    location: locationFields.location,
    locationsJson: locationFields.locationsJson,
    languagesJson:
      data.languagesJson.length > 0 ? JSON.stringify(data.languagesJson) : null,
    country: locationFields.country,
    workMode: data.workMode,
    employmentType: data.employmentType,
    salaryMin: data.salaryMin,
    salaryMax: data.salaryMax,
    salaryCurrency: data.salaryCurrency,
    descriptionMd: data.descriptionMd,
    status: data.status,
    closesAt: data.closesAt,
    loomVideoRequired: recordingFields.loomVideoRequired,
    loomVideoInstructions: recordingFields.loomVideoInstructions,
    audioRecordingRequired: recordingFields.audioRecordingRequired,
    audioRecordingMaxMinutes: recordingFields.audioRecordingMaxMinutes,
    audioRecordingInstructions: recordingFields.audioRecordingInstructions,
    publishedAt,
  };
}

function parseQuestions(formData: FormData): {
  questions: JobQuestionInput[];
  error?: string;
} {
  const raw = formData.get("questionsJson");
  if (typeof raw !== "string" || !raw.trim()) {
    return { questions: [] };
  }

  try {
    const parsed = jobQuestionsSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return { questions: [], error: parsed.error.issues[0]?.message ?? "Invalid questions" };
    }
    return {
      questions: parsed.data.filter((q) => q.label.trim().length > 0),
    };
  } catch {
    return { questions: [], error: "Invalid questions format" };
  }
}

async function saveJobQuestions(jobId: string, questions: JobQuestionInput[]) {
  await prisma.jobQuestion.deleteMany({ where: { jobId } });

  if (questions.length === 0) return;

  await prisma.jobQuestion.createMany({
    data: questions.map((q, index) => ({
      jobId,
      sortOrder: index,
      label: q.label,
      type: q.type,
      options: serializeQuestionOptions(q.options ?? []),
      required: q.required,
    })),
  });
}

export async function createJob(
  _prev: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = parseJobForm(formData);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => {
      const k = i.path[0];
      if (typeof k === "string") errors[k] = i.message;
    });
    return { errors };
  }

  const { questions, error: questionsError } = parseQuestions(formData);
  if (questionsError) {
    return { errors: { questions: questionsError } };
  }

  const data = parsed.data;
  const jobData = normalizeRecordingFields(data);
  const slug = await resolveUniqueSlug(data.slug || slugify(data.title));
  const locationFields = {
    location: formatJobLocationsDisplay(data.locationsJson),
    locationsJson: JSON.stringify(data.locationsJson),
    country: deriveJobCountryFromLocations(data.locationsJson),
  };

  const job = await prisma.job.create({
    data: toJobCreateInput(
      buildJobPersistData(
        data,
        slug,
        locationFields,
        jobData,
        data.status === "OPEN" ? new Date() : null,
      ),
    ),
  });

  await saveJobQuestions(job.id, questions);

  revalidatePath("/jobs");
  redirect("/jobs");
}

export async function updateJob(
  id: string,
  _prev: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = parseJobForm(formData);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => {
      const k = i.path[0];
      if (typeof k === "string") errors[k] = i.message;
    });
    return { errors };
  }

  const { questions, error: questionsError } = parseQuestions(formData);
  if (questionsError) {
    return { errors: { questions: questionsError } };
  }

  const data = parsed.data;
  const jobData = normalizeRecordingFields(data);
  const slug = data.slug || slugify(data.title);
  const locationFields = {
    location: formatJobLocationsDisplay(data.locationsJson),
    locationsJson: JSON.stringify(data.locationsJson),
    country: deriveJobCountryFromLocations(data.locationsJson),
  };
  const existing = await prisma.job.findFirst({
    where: { slug: data.slug, NOT: { id } },
  });
  if (existing) {
    return { errors: { slug: "This slug is already in use" } };
  }

  const current = await prisma.job.findUnique({ where: { id } });
  let publishedAt = current?.publishedAt ?? null;
  if (data.status === "OPEN" && !publishedAt) {
    publishedAt = new Date();
  }

  await prisma.job.update({
    where: { id },
    data: toJobUpdateInput(buildJobPersistData(data, slug, locationFields, jobData, publishedAt)),
  });

  await saveJobQuestions(id, questions);

  revalidatePath("/jobs");
  revalidatePath(`/jobs/${id}/edit`);
  redirect("/jobs");
}

export async function deleteJob(id: string) {
  await prisma.job.delete({ where: { id } });
  revalidatePath("/jobs");
  redirect("/jobs");
}
