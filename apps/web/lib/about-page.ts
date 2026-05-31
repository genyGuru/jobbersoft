import { getSiteContent } from "@jobbersoft/database";
import {
  ABOUT_PAGE_SLUG,
  DEFAULT_ABOUT_PAGE_CONTENT,
  parseAboutPageContentJson,
  type AboutPageContent,
} from "@jobbersoft/shared/about-page";

export async function getAboutPageContent(): Promise<AboutPageContent> {
  const row = await getSiteContent(ABOUT_PAGE_SLUG);
  return parseAboutPageContentJson(row?.contentJson ?? null);
}
