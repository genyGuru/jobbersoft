import { z } from "zod";
import { APPLICATION_STATUSES } from "../constants";
import { APPLICATION_COUNTRY_CODES } from "../application-countries";
import { isLinkedInProfileUrl, normalizeLinkedInUrl } from "../linkedin";

const phonePattern = /^[\d\s().+-]{7,30}$/;

export const applicationFormSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .max(30)
    .refine((v) => phonePattern.test(v.trim()), "Enter a valid phone number"),
  country: z.enum(APPLICATION_COUNTRY_CODES, {
    errorMap: () => ({ message: "Select your country" }),
  }),
  city: z.string().min(1, "City is required").max(100),  linkedinUrl: z.preprocess(
    (v) => {
      const s = typeof v === "string" ? v.trim() : "";
      if (!s) return "";
      return normalizeLinkedInUrl(s);
    },
    z
      .string()
      .min(1, "LinkedIn profile URL is required")
      .max(500)
      .refine(isLinkedInProfileUrl, {
        message:
          "Enter a valid LinkedIn profile URL (e.g. https://www.linkedin.com/in/yourname)",
      }),
  ),
  coverLetter: z.string().max(5000).optional().or(z.literal("")),
  loomVideoUrl: z.string().max(500).optional().or(z.literal("")),
});

export type ApplicationFormInput = z.infer<typeof applicationFormSchema>;

export const applicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
});

export type ApplicationStatusInput = z.infer<typeof applicationStatusSchema>;
