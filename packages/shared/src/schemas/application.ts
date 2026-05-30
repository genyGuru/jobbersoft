import { z } from "zod";
import { APPLICATION_STATUSES } from "../constants";

export const applicationFormSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  email: z.string().email("Enter a valid email"),
  phone: z.string().max(30).optional().or(z.literal("")),
  linkedinUrl: z
    .string()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
  coverLetter: z.string().max(5000).optional().or(z.literal("")),
  loomVideoUrl: z.string().max(500).optional().or(z.literal("")),
});

export type ApplicationFormInput = z.infer<typeof applicationFormSchema>;

export const applicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
});

export type ApplicationStatusInput = z.infer<typeof applicationStatusSchema>;
