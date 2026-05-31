import Link from "next/link";
import { getSiteContent } from "@jobbersoft/database";
import {
  ABOUT_PAGE_SLUG,
  parseAboutPageContentJson,
} from "@jobbersoft/shared/about-page";
import { AboutPageForm } from "@/components/about-page-form";

export default async function AdminAboutPage() {
  const row = await getSiteContent(ABOUT_PAGE_SLUG);
  const content = parseAboutPageContentJson(row?.contentJson ?? null);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">About us page</h1>
          <p className="mt-1 text-sm text-slate-600">
            Edit the public About us page shown on the careers site.
          </p>
        </div>
        <Link
          href={`${process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000"}/about-us`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          Preview on site →
        </Link>
      </div>
      <div className="mt-6">
        <AboutPageForm defaultContent={content} />
      </div>
    </div>
  );
}
