"use client";

import { useActionState } from "react";
import {
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  JOB_STATUSES,
  JOB_STATUS_LABELS,
  type EmploymentType,
  type JobStatus,
} from "@jobbersoft/shared";
import type { JobActionState } from "@/lib/actions/jobs";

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
  };
  submitLabel: string;
};

export function JobForm({ action, defaultValues, submitLabel }: JobFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-5">
      <Field label="Title" name="title" defaultValue={defaultValues?.title} error={state.errors?.title} required />
      <Field label="Slug" name="slug" defaultValue={defaultValues?.slug} error={state.errors?.slug} hint="URL path, e.g. senior-engineer" required />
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
  hint,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  hint?: string;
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
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
