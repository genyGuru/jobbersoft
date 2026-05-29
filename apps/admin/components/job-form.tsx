"use client";

import { useActionState, useEffect, useState } from "react";
import {
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  JOB_STATUSES,
  JOB_STATUS_LABELS,
  type EmploymentType,
  type JobStatus,
} from "@jobbersoft/shared/constants";
import { slugify } from "@jobbersoft/shared/slug";
import type { JobActionState } from "@/lib/actions/jobs";
import {
  JobQuestionsEditor,
  serializeQuestions,
  toQuestionDrafts,
  type QuestionDraft,
} from "@/components/job-questions-editor";
import type { JobQuestionInput } from "@jobbersoft/shared/job-question";

type JobFormProps = {
  action: (prev: JobActionState, formData: FormData) => Promise<JobActionState>;
  defaultValues?: {
    title: string;
    slug: string;
    department: string;
    location: string;
    employmentType: string;
    descriptionMd: string;
    status: string;
    questions?: JobQuestionInput[];
  };
  submitLabel: string;
};

export function JobForm({ action, defaultValues, submitLabel }: JobFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const isEdit = Boolean(defaultValues?.slug);

  const [title, setTitle] = useState(defaultValues?.title ?? "");
  const [slug, setSlug] = useState(defaultValues?.slug ?? "");
  const [slugManual, setSlugManual] = useState(isEdit);
  const [questions, setQuestions] = useState<QuestionDraft[]>(() =>
    defaultValues?.questions ? toQuestionDrafts(defaultValues.questions) : [],
  );

  const questionsJson = JSON.stringify(serializeQuestions(questions));

  useEffect(() => {
    if (!slugManual) {
      setSlug(slugify(title));
    }
  }, [title, slugManual]);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          id="title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {state.errors?.title && (
          <p className="mt-1 text-sm text-red-600">{state.errors.title}</p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="slug" className="block text-sm font-medium text-slate-700">
            URL slug
          </label>
          {slugManual && !isEdit && (
            <button
              type="button"
              onClick={() => setSlugManual(false)}
              className="text-xs text-brand-600 hover:underline"
            >
              Auto-generate from title
            </button>
          )}
        </div>
        <input
          id="slug"
          name="slug"
          value={slug}
          onChange={(e) => {
            setSlugManual(true);
            setSlug(e.target.value);
          }}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
        />
        <p className="mt-1 text-xs text-slate-500">
          {isEdit
            ? "Changing the slug updates the public job URL."
            : "Filled from the title. If taken, a number is added automatically (e.g. software-engineer-2)."}
        </p>
        {state.errors?.slug && (
          <p className="mt-1 text-sm text-red-600">{state.errors.slug}</p>
        )}
      </div>

      <Field label="Department" name="department" defaultValue={defaultValues?.department} error={state.errors?.department} required />
      <Field label="Location" name="location" defaultValue={defaultValues?.location} error={state.errors?.location} required />

      <div>
        <label htmlFor="employmentType" className="block text-sm font-medium text-slate-700">
          Employment type
        </label>
        <select
          id="employmentType"
          name="employmentType"
          defaultValue={defaultValues?.employmentType ?? "FULL_TIME"}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {EMPLOYMENT_TYPE_LABELS[t as EmploymentType]}
            </option>
          ))}
        </select>
        {state.errors?.employmentType && (
          <p className="mt-1 text-sm text-red-600">{state.errors.employmentType}</p>
        )}
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-medium text-slate-700">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={defaultValues?.status ?? "DRAFT"}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>
              {JOB_STATUS_LABELS[s as JobStatus]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="descriptionMd" className="block text-sm font-medium text-slate-700">
          Description (Markdown)
        </label>
        <textarea
          id="descriptionMd"
          name="descriptionMd"
          rows={12}
          required
          defaultValue={defaultValues?.descriptionMd}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
        />
        {state.errors?.descriptionMd && (
          <p className="mt-1 text-sm text-red-600">{state.errors.descriptionMd}</p>
        )}
      </div>

      <JobQuestionsEditor
        questions={questions}
        onChange={setQuestions}
        error={state.errors?.questions}
      />
      <input type="hidden" name="questionsJson" value={questionsJson} readOnly />

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  error,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
