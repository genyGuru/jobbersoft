import Link from "next/link";
import { LandingHero } from "@/components/landing-hero";

export default function HomePage() {
  return (
    <>
      <LandingHero />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <section id="about-us" className="scroll-mt-24 border-b border-slate-200 pb-16">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">About us</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">
            Jobbersoft helps teams ship great software and helps professionals find meaningful
            work. We combine a modern careers platform with tools for hiring and skill
            development — all in one place.
          </p>
        </section>

        <section id="find-talent" className="scroll-mt-24 border-b border-slate-200 py-16">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Find talent</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">
            Reach qualified candidates through our job board and application workflow. Post
            roles, review applicants, and move hiring forward without the friction of
            scattered spreadsheets.
          </p>
          <p className="mt-4 text-slate-600">
            Interested in hiring through Jobbersoft?{" "}
            <Link href="/#contact-us" className="font-medium text-brand-600 hover:underline">
              Get in touch
            </Link>
            .
          </p>
        </section>

        <section id="test-skills" className="scroll-mt-24 border-b border-slate-200 py-16">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Test your skills</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">
            Practice assessments and technical challenges tailored to real-world stacks. Show
            employers what you can build — coming soon to Jobbersoft.
          </p>
        </section>

        <section id="contact-us" className="scroll-mt-24 py-16">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Contact us</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">
            Questions about careers, hiring, or partnerships? Email us at{" "}
            <a
              href="mailto:hello@jobbersoft.com"
              className="font-medium text-brand-600 hover:underline"
            >
              hello@jobbersoft.com
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
