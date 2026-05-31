import Link from "next/link";
import { getSiteContent } from "@jobbersoft/database";
import { HOME_PAGE_SLUG, parseHomePageContentJson } from "@jobbersoft/shared/home-page";
import { HomePageForm } from "@/components/home-page-form";

export default async function AdminHomePage() {
  const row = await getSiteContent(HOME_PAGE_SLUG);
  const content = parseHomePageContentJson(row?.contentJson ?? null);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Home page</h1>
          <p className="mt-1 text-sm text-slate-600">Edit the public landing page content.</p>
        </div>
        <Link
          href={`${process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000"}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          Preview on site →
        </Link>
      </div>
      <div className="mt-6">
        <HomePageForm defaultContent={content} />
      </div>
    </div>
  );
}
