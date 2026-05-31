import { z } from "zod";
import { EMPLOYMENT_TYPES, JOB_STATUSES, WORK_MODES } from "../constants";
import { jobLocationsSchema } from "../job-locations";
import { jobLanguagesSchema } from "../job-languages";
import { SALARY_CURRENCIES } from "../salary";

function emptyToNull(value: unknown): null | unknown {
  if (value === "" || value === null || value === undefined) return null;
  return value;
}

function toOptionalInt(value: unknown): number | null {
  const v = emptyToNull(value);
  if (v === null) return null;
  const n = typeof v === "number" ? v : Number(v);
  if (Number.isNaN(n)) return null;
  return Math.trunc(n);
}

export const jobFormSchema = z
  .object({
    title: z.string().min(1, "Title is required").max(200),
    slug: z
      .string()
      .max(200)
      .optional()
      .or(z.literal(""))
      .refine(
        (value) => !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
        "Use lowercase letters, numbers, and hyphens",
      ),
    department: z.string().min(1, "Department is required").max(100),
    locationsJson: z.preprocess(
      (v) => {
        if (typeof v !== "string" || !v.trim()) return [];
        try {
          return JSON.parse(v);
        } catch {
          return [];
        }
      },
      jobLocationsSchema,
    ),
    languagesJson: z.preprocess(
      (v) => {
        if (typeof v !== "string" || !v.trim()) return [];
        try {
          return JSON.parse(v);
        } catch {
          return [];
        }
      },
      jobLanguagesSchema,
    ),
    workMode: z
      .union([z.enum(WORK_MODES), z.literal("")])
      .optional()
      .transform((v) => (!v ? null : v)),
    employmentType: z
      .union([z.enum(EMPLOYMENT_TYPES), z.literal("")])
      .optional()
      .transform((v) => (!v ? null : v)),
    salaryMin: z.preprocess(toOptionalInt, z.number().int().nonnegative().nullable()),
    salaryMax: z.preprocess(toOptionalInt, z.number().int().nonnegative().nullable()),
    salaryCurrency: z.preprocess(
      (v) => {
        const cleaned = emptyToNull(v);
        return cleaned === null ? null : String(cleaned).trim().toUpperCase();
      },
      z.enum(SALARY_CURRENCIES).nullable(),
    ),
    descriptionMd: z.string().min(1, "Description is required"),
    status: z.enum(JOB_STATUSES),
    loomVideoRequired: z.preprocess(
      (v) => v === true || v === "true" || v === "on" || v === "1",
      z.boolean(),
    ),
    loomVideoInstructions: z.preprocess(
      (v) => {
        const cleaned = emptyToNull(v);
        return cleaned === null ? null : String(cleaned).trim();
      },
      z.string().max(2000).nullable(),
    ),
    audioRecordingRequired: z.preprocess(
      (v) => v === true || v === "true" || v === "on" || v === "1",
      z.boolean(),
    ),
    audioRecordingMaxMinutes: z.preprocess(
      (v) => {
        const cleaned = emptyToNull(v);
        if (cleaned === null) return null;
        const n = Number(cleaned);
        return Number.isNaN(n) ? null : Math.trunc(n);
      },
      z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable(),
    ),
    audioRecordingInstructions: z.preprocess(
      (v) => {
        const cleaned = emptyToNull(v);
        return cleaned === null ? null : String(cleaned).trim();
      },
      z.string().max(2000).nullable(),
    ),
    closesAt: z.preprocess(
      (v) => {
        const cleaned = emptyToNull(v);
        if (cleaned === null) return null;
        const d = new Date(String(cleaned));
        return Number.isNaN(d.getTime()) ? null : d;
      },
      z.date().nullable(),
    ),
  })
  .superRefine((data, ctx) => {
    if (
      data.salaryMin != null &&
      data.salaryMax != null &&
      data.salaryMin > data.salaryMax
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Maximum must be greater than or equal to minimum",
        path: ["salaryMax"],
      });
    }

    const hasSalary = data.salaryMin != null || data.salaryMax != null;
    if (hasSalary && !data.salaryCurrency) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select a currency when entering a salary range",
        path: ["salaryCurrency"],
      });
    }

    if (data.loomVideoRequired && !data.loomVideoInstructions) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Add instructions for applicants when Loom video is required",
        path: ["loomVideoInstructions"],
      });
    }

    if (data.loomVideoRequired && data.audioRecordingRequired) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Choose either video introduction or audio recording, not both",
        path: ["audioRecordingRequired"],
      });
    }

    if (data.audioRecordingRequired && data.audioRecordingMaxMinutes == null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select a maximum recording length (1, 2, or 3 minutes)",
        path: ["audioRecordingMaxMinutes"],
      });
    }

    if (data.audioRecordingRequired && !data.audioRecordingInstructions) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Add instructions for applicants when audio recording is required",
        path: ["audioRecordingInstructions"],
      });
    }
  });

export type JobFormInput = z.infer<typeof jobFormSchema>;
