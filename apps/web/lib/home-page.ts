import { getSiteContent } from "@jobbersoft/database";
import { HOME_PAGE_SLUG, parseHomePageContentJson, type HomePageContent } from "@jobbersoft/shared/home-page";

export async function getHomePageContent(): Promise<HomePageContent> {
  const row = await getSiteContent(HOME_PAGE_SLUG);
  return parseHomePageContentJson(row?.contentJson ?? null);
}
