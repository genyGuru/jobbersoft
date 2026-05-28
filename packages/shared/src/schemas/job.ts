import { z } from "zod";
import { EMPLOYMENT_TYPES, JOB_STATUSES } from "../constants";

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
  department: z.string().min(1, "Department is required").max(100),
  location: z.string().min(1, "Location is required").max(200),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  descriptionMd: z.string().min(1, "Description is required"),
  status: z.enum(JOB_STATUSES),
});

export type JobFormInput = z.infer<typeof jobFormSchema>;
