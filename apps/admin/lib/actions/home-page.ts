"use server";

import { revalidatePath } from "next/cache";
import { upsertSiteContent } from "@jobbersoft/database";
import {
  HOME_PAGE_SLUG,
  homePageContentSchema,
  type HomeOffice,
  type HomeStat,
} from "@jobbersoft/shared/home-page";

export type HomePageActionState = {
  errors?: Record<string, string>;
  message?: string;
};

function parseJsonArray<T>(raw: FormDataEntryValue | null): T[] {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function updateHomePageContent(
  _prev: HomePageActionState,
  formData: FormData,
): Promise<HomePageActionState> {
  const parsed = homePageContentSchema.safeParse({
    heroEyebrow: formData.get("heroEyebrow"),
    heroTitle: formData.get("heroTitle"),
    heroHighlight: formData.get("heroHighlight"),
    heroBody: formData.get("heroBody"),
    whyBody: formData.get("whyBody"),
    stats: parseJsonArray<HomeStat>(formData.get("statsJson")),
    employersEyebrow: formData.get("employersEyebrow"),
    employersTitle: formData.get("employersTitle"),
    employersBody: formData.get("employersBody"),
    employersCtaLabel: formData.get("employersCtaLabel"),
    employersBadge: formData.get("employersBadge"),
    jobsEyebrow: formData.get("jobsEyebrow"),
    jobsTitle: formData.get("jobsTitle"),
    jobsBody: formData.get("jobsBody"),
    jobsCtaLabel: formData.get("jobsCtaLabel"),
    skillsEyebrow: formData.get("skillsEyebrow"),
    skillsTitle: formData.get("skillsTitle"),
    skillsSubtitle: formData.get("skillsSubtitle"),
    skillsBody: formData.get("skillsBody"),
    skillsCtaLabel: formData.get("skillsCtaLabel"),
    clientsEyebrow: formData.get("clientsEyebrow"),
    clientsTitle: formData.get("clientsTitle"),
    clientsSubtitle: formData.get("clientsSubtitle"),
    reviewsEyebrow: formData.get("reviewsEyebrow"),
    reviewsTitle: formData.get("reviewsTitle"),
    reviewsSubtitle: formData.get("reviewsSubtitle"),
    testimonialQuote: formData.get("testimonialQuote"),
    testimonialAuthor: formData.get("testimonialAuthor"),
    testimonialCompany: formData.get("testimonialCompany"),
    contactTitle: formData.get("contactTitle"),
    contactBody: formData.get("contactBody"),
    offices: parseJsonArray<HomeOffice>(formData.get("officesJson")),
    contactEmail: formData.get("contactEmail"),
    contactPhone: formData.get("contactPhone"),
    blogEyebrow: formData.get("blogEyebrow"),
    blogTitle: formData.get("blogTitle"),
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.map(String).join(".") || "form";
      errors[key] = issue.message;
    }
    return { errors };
  }

  await upsertSiteContent(HOME_PAGE_SLUG, JSON.stringify(parsed.data));
  revalidatePath("/");

  return { message: "Home page saved." };
}
