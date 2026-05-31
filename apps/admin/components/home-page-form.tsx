"use client";

import { useActionState, useState } from "react";
import type { HomeOffice, HomePageContent, HomeStat } from "@jobbersoft/shared/home-page";
import { updateHomePageContent, type HomePageActionState } from "@/lib/actions/home-page";

type HomePageFormProps = {
  defaultContent: HomePageContent;
};

function Field({
  label,
  name,
  defaultValue,
  error,
  multiline,
  rows = 4,
}: {
  label: string;
  name: string;
  defaultValue: string;
  error?: string;
  multiline?: boolean;
  rows?: number;
}) {
  const className = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {multiline ? (
        <textarea id={name} name={name} rows={rows} defaultValue={defaultValue} className={className} />
      ) : (
        <input id={name} name={name} type="text" defaultValue={defaultValue} className={className} />
      )}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

export function HomePageForm({ defaultContent }: HomePageFormProps) {
  const [state, formAction, pending] = useActionState(updateHomePageContent, {} as HomePageActionState);
  const [stats, setStats] = useState<HomeStat[]>(defaultContent.stats);
  const [offices, setOffices] = useState<HomeOffice[]>(defaultContent.offices);

  return (
    <form action={formAction} className="space-y-8">
      <Section title="Hero">
        <Field label="Eyebrow" name="heroEyebrow" defaultValue={defaultContent.heroEyebrow} error={state.errors?.heroEyebrow} />
        <Field label="Title" name="heroTitle" defaultValue={defaultContent.heroTitle} error={state.errors?.heroTitle} />
        <Field label="Highlight phrase" name="heroHighlight" defaultValue={defaultContent.heroHighlight} error={state.errors?.heroHighlight} />
        <Field label="Lead text" name="heroBody" defaultValue={defaultContent.heroBody} multiline rows={3} error={state.errors?.heroBody} />
        <Field label="Why section body" name="whyBody" defaultValue={defaultContent.whyBody} multiline rows={6} error={state.errors?.whyBody} />
      </Section>

      <Section title="Stats">
        <ul className="space-y-4">
          {stats.map((stat, index) => (
            <li key={index} className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
              <input
                type="text"
                value={stat.value}
                onChange={(e) =>
                  setStats((items) => items.map((s, i) => (i === index ? { ...s, value: e.target.value } : s)))
                }
                placeholder="1500+"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={stat.title}
                onChange={(e) =>
                  setStats((items) => items.map((s, i) => (i === index ? { ...s, title: e.target.value } : s)))
                }
                placeholder="Title"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                value={stat.body}
                onChange={(e) =>
                  setStats((items) => items.map((s, i) => (i === index ? { ...s, body: e.target.value } : s)))
                }
                rows={2}
                placeholder="Description"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-3"
              />
            </li>
          ))}
        </ul>
        <input type="hidden" name="statsJson" value={JSON.stringify(stats)} readOnly />
      </Section>

      <Section title="Employers (Find talent)">
        <Field label="Eyebrow" name="employersEyebrow" defaultValue={defaultContent.employersEyebrow} />
        <Field label="Title" name="employersTitle" defaultValue={defaultContent.employersTitle} />
        <Field label="Body" name="employersBody" defaultValue={defaultContent.employersBody} multiline rows={4} />
        <Field label="CTA button label" name="employersCtaLabel" defaultValue={defaultContent.employersCtaLabel} />
        <Field label="Badge text" name="employersBadge" defaultValue={defaultContent.employersBadge} />
      </Section>

      <Section title="Job seekers">
        <Field label="Eyebrow" name="jobsEyebrow" defaultValue={defaultContent.jobsEyebrow} />
        <Field label="Title" name="jobsTitle" defaultValue={defaultContent.jobsTitle} />
        <Field label="Body" name="jobsBody" defaultValue={defaultContent.jobsBody} multiline rows={4} />
        <Field label="CTA button label" name="jobsCtaLabel" defaultValue={defaultContent.jobsCtaLabel} />
      </Section>

      <Section title="Test skills">
        <Field label="Eyebrow" name="skillsEyebrow" defaultValue={defaultContent.skillsEyebrow} />
        <Field label="Title" name="skillsTitle" defaultValue={defaultContent.skillsTitle} />
        <Field label="Subtitle" name="skillsSubtitle" defaultValue={defaultContent.skillsSubtitle} />
        <Field label="Body" name="skillsBody" defaultValue={defaultContent.skillsBody} multiline rows={5} />
        <Field label="CTA button label" name="skillsCtaLabel" defaultValue={defaultContent.skillsCtaLabel} />
      </Section>

      <Section title="Clients">
        <Field label="Eyebrow" name="clientsEyebrow" defaultValue={defaultContent.clientsEyebrow} />
        <Field label="Title" name="clientsTitle" defaultValue={defaultContent.clientsTitle} />
        <Field label="Subtitle" name="clientsSubtitle" defaultValue={defaultContent.clientsSubtitle} multiline rows={2} />
        <p className="text-xs text-slate-500">Client logos are managed as static assets in the public site.</p>
      </Section>

      <Section title="Reviews & testimonial">
        <Field label="Eyebrow" name="reviewsEyebrow" defaultValue={defaultContent.reviewsEyebrow} />
        <Field label="Title" name="reviewsTitle" defaultValue={defaultContent.reviewsTitle} />
        <Field label="Subtitle" name="reviewsSubtitle" defaultValue={defaultContent.reviewsSubtitle} multiline rows={2} />
        <Field label="Quote" name="testimonialQuote" defaultValue={defaultContent.testimonialQuote} multiline rows={3} />
        <Field label="Author" name="testimonialAuthor" defaultValue={defaultContent.testimonialAuthor} />
        <Field label="Company" name="testimonialCompany" defaultValue={defaultContent.testimonialCompany} />
      </Section>

      <Section title="Contact">
        <Field label="Title" name="contactTitle" defaultValue={defaultContent.contactTitle} />
        <Field label="Body" name="contactBody" defaultValue={defaultContent.contactBody} multiline rows={3} />
        <Field label="Email" name="contactEmail" defaultValue={defaultContent.contactEmail} />
        <Field label="Phone" name="contactPhone" defaultValue={defaultContent.contactPhone} />
        <ul className="space-y-4">
          {offices.map((office, index) => (
            <li key={index} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <input
                type="text"
                value={office.name}
                onChange={(e) =>
                  setOffices((items) => items.map((o, i) => (i === index ? { ...o, name: e.target.value } : o)))
                }
                placeholder="Office name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                value={office.address}
                onChange={(e) =>
                  setOffices((items) => items.map((o, i) => (i === index ? { ...o, address: e.target.value } : o)))
                }
                rows={3}
                placeholder="Address"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </li>
          ))}
        </ul>
        <input type="hidden" name="officesJson" value={JSON.stringify(offices)} readOnly />
      </Section>

      <Section title="Blog">
        <Field label="Eyebrow" name="blogEyebrow" defaultValue={defaultContent.blogEyebrow} />
        <Field label="Title" name="blogTitle" defaultValue={defaultContent.blogTitle} />
      </Section>

      {state.message && (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save home page"}
      </button>
    </form>
  );
}
