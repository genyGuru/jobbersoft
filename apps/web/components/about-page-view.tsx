import Image from "next/image";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import { ClientLogosCarousel } from "@/components/client-logos-carousel";
import type { AboutPageContent } from "@jobbersoft/shared/about-page";

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="mt-4 leading-relaxed text-slate-600 first:mt-0">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-800">{children}</strong>
  ),
};

type AboutPageViewProps = {
  content: AboutPageContent;
};

export function AboutPageView({ content }: AboutPageViewProps) {
  return (
    <article className="space-y-16">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {content.pageTitle}
        </h1>
        <div className="mt-6 max-w-3xl">
          <ReactMarkdown components={markdownComponents}>{content.introMarkdown}</ReactMarkdown>
        </div>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">{content.overviewTitle}</h2>
        <p className="mt-4 leading-relaxed text-slate-600">{content.overviewBody}</p>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-900">{content.helpTitle}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {content.helpItems.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-brand-700">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <div className="relative aspect-[21/9] w-full bg-brand-900">
          <Image
            src="/banner.png"
            alt=""
            fill
            className="object-cover opacity-90"
            sizes="(max-width: 768px) 100vw, 896px"
            priority={false}
          />
          <div className="absolute inset-0 flex items-center justify-center bg-brand-900/40 px-6">
            <p className="max-w-2xl text-center text-lg font-semibold uppercase tracking-wide text-white sm:text-xl">
              {content.clientsEyebrow}
            </p>
          </div>
        </div>
        <div className="px-6 py-10 sm:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
            {content.clientsTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            {content.clientsSubtitle}
          </p>
          <ClientLogosCarousel edgeFadeClassName="from-slate-50" />
        </div>
      </section>
    </article>
  );
}
