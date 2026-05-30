import Image from "next/image";
import Link from "next/link";

export function LandingHero() {
  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative min-h-[min(28rem,70vh)] w-full sm:min-h-[32rem]">
        <Image
          src="/banner.png"
          alt=""
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-brand-900/85 via-brand-800/70 to-slate-900/60"
          aria-hidden
        />

        <div className="relative mx-auto flex min-h-[min(28rem,70vh)] max-w-7xl flex-col justify-center px-4 py-16 sm:min-h-[32rem] sm:px-6 sm:py-20 lg:px-8">
          {/* <p className="text-sm font-semibold uppercase tracking-widest text-brand-100">
            Welcome to Jobbersoft
          </p> */}
          {/* <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            Build software. Grow careers. Hire talent.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-100 sm:text-xl">
            Whether you are looking for your next role, hiring engineers, or sharpening your
            skills — we connect people with opportunities.
          </p> */}
          {/* <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/careers"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-700 shadow-md transition hover:bg-brand-50"
            >
              Find a job
            </Link>
            <Link
              href="/#contact-us"
              className="rounded-full border-2 border-white/90 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Contact us
            </Link>
          </div> */}
        </div>
      </div>
    </section>
  );
}
