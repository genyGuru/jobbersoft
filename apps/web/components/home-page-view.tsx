import Image from "next/image";
import Link from "next/link";
import { ClientLogosCarousel } from "@/components/client-logos-carousel";
import type { HomePageContent } from "@jobbersoft/shared/home-page";

type HomePageViewProps = {
  content: HomePageContent;
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 sm:text-sm">
      {children}
    </p>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
      {children}
    </h2>
  );
}

export function HomePageView({ content }: HomePageViewProps) {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="relative min-h-[min(32rem,85vh)] w-full">
          <Image src="/banner.png" alt="" fill className="object-cover object-center" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-900/90 via-brand-800/80 to-slate-900/70" />
          <div className="relative mx-auto flex min-h-[min(32rem,85vh)] max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 lg:px-8">
            <Eyebrow>{content.heroEyebrow}</Eyebrow>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              {content.heroTitle}{" "}
              <span className="text-brand-200">{content.heroHighlight}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-100">{content.heroBody}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/careers"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-700 shadow-lg transition hover:bg-brand-50"
              >
                Find a job
              </Link>
              <Link
                href="#find-talent"
                className="rounded-full border-2 border-white/90 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Hire talent
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-xl">
            <Image
              src="/landing/why-team.jpg"
              alt="Jobbersoft recruitment team"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div>
            <Eyebrow>Why Jobbersoft</Eyebrow>
            <SectionTitle>Sustainable recruiting that scales with you</SectionTitle>
            <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg">{content.whyBody}</p>
            <Link href="/about-us" className="mt-6 inline-flex font-semibold text-brand-600 hover:text-brand-700">
              Learn more about us →
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {content.stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm transition hover:border-brand-200 hover:shadow-md"
            >
              <p className="text-3xl font-bold text-brand-700">{stat.value}</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{stat.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{stat.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="find-talent" className="scroll-mt-24 bg-slate-900 py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-200 sm:text-sm">
              {content.employersEyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              {content.employersTitle}
            </h2>
            <p className="mt-6 leading-relaxed text-slate-300">{content.employersBody}</p>
            <span className="mt-4 inline-block rounded-full bg-brand-600/20 px-4 py-1 text-sm font-medium text-brand-100">
              {content.employersBadge}
            </span>
            <div className="mt-8">
              <Link
                href="#contact-us"
                className="inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
              >
                {content.employersCtaLabel}
              </Link>
            </div>
          </div>
          <div className="relative order-1 aspect-[4/3] overflow-hidden rounded-2xl lg:order-2">
            <Image
              src="/landing/candidates.jpg"
              alt="Professional candidates"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-12 text-white shadow-xl sm:px-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-100 sm:text-sm">
            {content.jobsEyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            {content.jobsTitle}
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-brand-50">{content.jobsBody}</p>
          <Link
            href="/careers"
            className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            {content.jobsCtaLabel}
          </Link>
        </div>
      </section>

      <section id="test-skills" className="scroll-mt-24 border-y border-slate-200 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <Eyebrow>{content.skillsEyebrow}</Eyebrow>
          <SectionTitle>{content.skillsTitle}</SectionTitle>
          <p className="mt-2 text-xl font-medium text-brand-700">{content.skillsSubtitle}</p>
          <p className="mt-6 text-lg leading-relaxed text-slate-600">{content.skillsBody}</p>
          <Link
            href="/careers"
            className="mt-8 inline-flex rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            {content.skillsCtaLabel}
          </Link>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <Eyebrow>{content.clientsEyebrow}</Eyebrow>
          <SectionTitle>{content.clientsTitle}</SectionTitle>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">{content.clientsSubtitle}</p>
        </div>
        <div className="mt-12">
          <ClientLogosCarousel />
        </div>
      </section>

      <section className="bg-slate-100 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Eyebrow>{content.reviewsEyebrow}</Eyebrow>
            <SectionTitle>{content.reviewsTitle}</SectionTitle>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">{content.reviewsSubtitle}</p>
          </div>
          <blockquote className="mx-auto mt-12 max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <p className="text-lg leading-relaxed text-slate-700">&ldquo;{content.testimonialQuote}&rdquo;</p>
            <footer className="mt-6 border-t border-slate-100 pt-6">
              <p className="font-semibold text-slate-900">{content.testimonialAuthor}</p>
              <p className="text-sm text-slate-500">{content.testimonialCompany}</p>
            </footer>
          </blockquote>
        </div>
      </section>

      <section id="contact-us" className="scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <Eyebrow>Our offices</Eyebrow>
            <SectionTitle>{content.contactTitle}</SectionTitle>
            <p className="mt-6 leading-relaxed text-slate-600">{content.contactBody}</p>
            <div className="mt-8 space-y-6">
              {content.offices.map((office) => (
                <div key={office.name} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="font-semibold text-slate-900">{office.name}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {office.address}
                  </p>
                </div>
              ))}
            </div>
            <dl className="mt-8 space-y-3 text-sm">
              <div>
                <dt className="font-medium text-slate-500">Email</dt>
                <dd>
                  <a href={`mailto:${content.contactEmail}`} className="text-brand-600 hover:underline">
                    {content.contactEmail}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Phone</dt>
                <dd>
                  <a href={`tel:${content.contactPhone.replace(/\s/g, "")}`} className="text-brand-600 hover:underline">
                    {content.contactPhone}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-xl lg:aspect-auto lg:min-h-[28rem]">
            <Image
              src="/landing/contact.jpg"
              alt="Contact Jobbersoft"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <Eyebrow>{content.blogEyebrow}</Eyebrow>
          <SectionTitle>{content.blogTitle}</SectionTitle>
          <p className="mx-auto mt-4 max-w-xl text-slate-600">
            Insights on hiring, training, and career growth — new articles coming soon.
          </p>
        </div>
      </section>
    </>
  );
}
