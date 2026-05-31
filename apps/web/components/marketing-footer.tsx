import Image from "next/image";
import Link from "next/link";
import { getHomePageContent } from "@/lib/home-page";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/about-us" },
  { label: "Find a job", href: "/careers" },
  { label: "Find talent", href: "/#find-talent" },
  { label: "Test your skills", href: "/#test-skills" },
  { label: "Contact us", href: "/#contact-us" },
] as const;

const MAP_QUERY = encodeURIComponent("371 Hoes Lane, Piscataway, NJ 08854");

export async function MarketingFooter() {
  const content = await getHomePageContent();
  const primaryOffice = content.offices[0];

  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Find us</h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-700 shadow-lg">
              <iframe
                title="Jobbersoft office map"
                src={`https://maps.google.com/maps?q=${MAP_QUERY}&z=14&output=embed`}
                className="aspect-[4/3] w-full min-h-[220px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            {primaryOffice && (
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                <span className="font-medium text-slate-200">{primaryOffice.name}</span>
                <br />
                {primaryOffice.address.replace(/\n/g, ", ")}
              </p>
            )}
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Quick links</h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-300 transition hover:text-white hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h2>
            <div className="mt-4 space-y-4">
              <Link href="/" className="inline-block rounded-xl border border-slate-700 bg-white p-2">
                <Image
                  src="/jobbersoft-logo.png"
                  alt="Jobbersoft"
                  width={160}
                  height={40}
                  className="h-8 w-auto"
                />
              </Link>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-medium text-slate-400">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${content.contactEmail}`}
                      className="text-brand-300 transition hover:text-brand-200 hover:underline"
                    >
                      {content.contactEmail}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-400">Phone</dt>
                  <dd>
                    <a
                      href={`tel:${content.contactPhone.replace(/\s/g, "")}`}
                      className="text-brand-300 transition hover:text-brand-200 hover:underline"
                    >
                      {content.contactPhone}
                    </a>
                  </dd>
                </div>
                {content.offices.slice(1).map((office) => (
                  <div key={office.name}>
                    <dt className="font-medium text-slate-400">{office.name}</dt>
                    <dd className="whitespace-pre-line leading-relaxed text-slate-300">
                      {office.address}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-slate-500">
            Copyright by Jobbersoft. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
