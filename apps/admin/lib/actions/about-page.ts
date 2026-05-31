"use server";

import { revalidatePath } from "next/cache";
import { upsertSiteContent } from "@jobbersoft/database";
import {
  ABOUT_PAGE_SLUG,
  aboutPageContentSchema,
  type AboutPageHelpItem,
} from "@jobbersoft/shared/about-page";

export type AboutPageActionState = {
  errors?: Record<string, string>;
  message?: string;
};

function parseHelpItems(formData: FormData): AboutPageHelpItem[] {
  const raw = formData.get("helpItemsJson");
  if (typeof raw !== "string" || !raw.trim()) return [];

  try {
    const parsed = JSON.parse(raw) as AboutPageHelpItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function updateAboutPageContent(
  _prev: AboutPageActionState,
  formData: FormData,
): Promise<AboutPageActionState> {
  const parsed = aboutPageContentSchema.safeParse({
    pageTitle: formData.get("pageTitle"),
    introMarkdown: formData.get("introMarkdown"),
    overviewTitle: formData.get("overviewTitle"),
    overviewBody: formData.get("overviewBody"),
    helpTitle: formData.get("helpTitle"),
    helpItems: parseHelpItems(formData),
    clientsEyebrow: formData.get("clientsEyebrow"),
    clientsTitle: formData.get("clientsTitle"),
    clientsSubtitle: formData.get("clientsSubtitle"),
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.map(String).join(".") || "form";
      errors[key] = issue.message;
    }
    return { errors };
  }

  await upsertSiteContent(ABOUT_PAGE_SLUG, JSON.stringify(parsed.data));

  revalidatePath("/about-us");

  return { message: "About page saved." };
}
