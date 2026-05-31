import type { Metadata } from "next";
import { getAboutPageContent } from "@/lib/about-page";
import { AboutPageView } from "@/components/about-page-view";

export const metadata: Metadata = {
  title: "About us",
  description: "Learn about Jobbersoft — training, recruitment, and career guidance.",
};

export default async function AboutUsPage() {
  const content = await getAboutPageContent();

  return <AboutPageView content={content} />;
}
