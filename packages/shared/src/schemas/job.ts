import { z } from "zod";
import { EMPLOYMENT_TYPES, JOB_COUNTRIES, JOB_STATUSES, WORK_MODES } from "../constants";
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
    location: z.string().min(1, "Location is required").max(200),
    workMode: z
      .union([z.enum(WORK_MODES), z.literal("")])
      .optional()
      .transform((v) => (!v ? null : v)),
    country: z
      .union([z.enum(JOB_COUNTRIES), z.literal("")])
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
  });

export type JobFormInput = z.infer<typeof jobFormSchema>;
