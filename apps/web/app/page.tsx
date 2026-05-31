import { getHomePageContent } from "@/lib/home-page";
import { HomePageView } from "@/components/home-page-view";

export default async function HomePage() {
  const content = await getHomePageContent();
  return <HomePageView content={content} />;
}
