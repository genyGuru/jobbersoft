"use client";

import { useActionState, useEffect, useState } from "react";
import {
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  JOB_COUNTRIES,
  JOB_COUNTRY_LABELS,
  JOB_STATUSES,
  JOB_STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
  type EmploymentType,
  type JobCountry,
  type JobStatus,
  type WorkMode,
} from "@jobbersoft/shared/constants";
import {
  SALARY_CURRENCIES,
  SALARY_CURRENCY_LABELS,
  type SalaryCurrency,
} from "@jobbersoft/shared/salary";
import { slugify } from "@jobbersoft/shared/slug";
import type { JobActionState } from "@/lib/actions/jobs";
import {
  JobQuestionsEditor,
  serializeQuestions,
  toQuestionDrafts,
  type QuestionDraft,
} from "@/components/job-questions-editor";
import type { JobQuestionInput } from "@jobbersoft/shared/job-question";
import { DEFAULT_LOOM_VIDEO_INSTRUCTIONS } from "@jobbersoft/shared/loom";
import {
  AUDIO_RECORDING_LENGTHS,
  DEFAULT_AUDIO_RECORDING_INSTRUCTIONS,
  type AudioRecordingLength,
} from "@jobbersoft/shared/audio";

type JobFormProps = {
  action: (prev: JobActionState, formData: FormData) => Promise<JobActionState>;
  defaultValues?: {
    title: string;
    slug: string;
    department: string;
    location: string;
    workMode: string;
    country: string;
    employmentType: string;
    salaryMin?: number | null;
    salaryMax?: number | null;
    salaryCurrency?: string | null;
    descriptionMd: string;
    status: string;
    closesAt?: Date | null;
    loomVideoRequired?: boolean;
    loomVideoInstructions?: string | null;
    audioRecordingRequired?: boolean;
    audioRecordingMaxMinutes?: number | null;
    audioRecordingInstructions?: string | null;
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
  const [loomRequired, setLoomRequired] = useState(defaultValues?.loomVideoRequired ?? false);
  const [loomInstructions, setLoomInstructions] = useState(
    defaultValues?.loomVideoInstructions ?? DEFAULT_LOOM_VIDEO_INSTRUCTIONS,
  );
  const [audioRequired, setAudioRequired] = useState(defaultValues?.audioRecordingRequired ?? false);
  const [audioMaxMinutes, setAudioMaxMinutes] = useState<AudioRecordingLength>(
    (defaultValues?.audioRecordingMaxMinutes as AudioRecordingLength | undefined) ?? 2,
  );
  const [audioInstructions, setAudioInstructions] = useState(
    defaultValues?.audioRecordingInstructions ?? DEFAULT_AUDIO_RECORDING_INSTRUCTIONS,
  );

  function enableVideo() {
    setLoomRequired(true);
    setAudioRequired(false);
    if (!loomInstructions.trim()) {
      setLoomInstructions(DEFAULT_LOOM_VIDEO_INSTRUCTIONS);
    }
  }

  function enableAudio() {
    setAudioRequired(true);
    setLoomRequired(false);
    if (!audioInstructions.trim()) {
      setAudioInstructions(DEFAULT_AUDIO_RECORDING_INSTRUCTIONS);
    }
  }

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="workMode" className="block text-sm font-medium text-slate-700">
            Work mode <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <select
            id="workMode"
            name="workMode"
            defaultValue={defaultValues?.workMode ?? ""}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Not specified</option>
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {WORK_MODE_LABELS[mode as WorkMode]}
              </option>
            ))}
          </select>
          {state.errors?.workMode && (
            <p className="mt-1 text-sm text-red-600">{state.errors.workMode}</p>
          )}
        </div>
        <div>
          <label htmlFor="country" className="block text-sm font-medium text-slate-700">
            Country <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <select
            id="country"
            name="country"
            defaultValue={defaultValues?.country ?? ""}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Not specified</option>
            {JOB_COUNTRIES.map((code) => (
              <option key={code} value={code}>
                {JOB_COUNTRY_LABELS[code as JobCountry]}
              </option>
            ))}
          </select>
          {state.errors?.country && (
            <p className="mt-1 text-sm text-red-600">{state.errors.country}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="employmentType" className="block text-sm font-medium text-slate-700">
          Employment type <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <select
          id="employmentType"
          name="employmentType"
          defaultValue={defaultValues?.employmentType ?? ""}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Not specified</option>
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

      <fieldset className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <legend className="px-1 text-sm font-medium text-slate-700">
          Salary range <span className="font-normal text-slate-400">(optional)</span>
        </legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="salaryMin" className="block text-xs font-medium text-slate-600">
              Minimum
            </label>
            <input
              id="salaryMin"
              name="salaryMin"
              type="number"
              min={0}
              step={1}
              placeholder="e.g. 80000"
              defaultValue={defaultValues?.salaryMin ?? ""}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {state.errors?.salaryMin && (
              <p className="mt-1 text-sm text-red-600">{state.errors.salaryMin}</p>
            )}
          </div>
          <div>
            <label htmlFor="salaryMax" className="block text-xs font-medium text-slate-600">
              Maximum
            </label>
            <input
              id="salaryMax"
              name="salaryMax"
              type="number"
              min={0}
              step={1}
              placeholder="e.g. 120000"
              defaultValue={defaultValues?.salaryMax ?? ""}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {state.errors?.salaryMax && (
              <p className="mt-1 text-sm text-red-600">{state.errors.salaryMax}</p>
            )}
          </div>
          <div>
            <label htmlFor="salaryCurrency" className="block text-xs font-medium text-slate-600">
              Currency
            </label>
            <select
              id="salaryCurrency"
              name="salaryCurrency"
              defaultValue={defaultValues?.salaryCurrency ?? ""}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select currency</option>
              {SALARY_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {SALARY_CURRENCY_LABELS[c as SalaryCurrency]}
                </option>
              ))}
            </select>
            {state.errors?.salaryCurrency && (
              <p className="mt-1 text-sm text-red-600">{state.errors.salaryCurrency}</p>
            )}
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Shown on the public job page when min or max is set. Currency is required if you enter a
          salary.
        </p>
      </fieldset>

      <div>
        <label htmlFor="closesAt" className="block text-sm font-medium text-slate-700">
          Closing date <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <input
          id="closesAt"
          name="closesAt"
          type="date"
          defaultValue={
            defaultValues?.closesAt
              ? defaultValues.closesAt.toISOString().slice(0, 10)
              : ""
          }
          className="mt-1 w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <p className="mt-1 text-xs text-slate-500">
          After this date the job is hidden from the public list and applications are blocked.
        </p>
        {state.errors?.closesAt && (
          <p className="mt-1 text-sm text-red-600">{state.errors.closesAt}</p>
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

      <fieldset className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <legend className="px-1 text-sm font-medium text-slate-700">Applicant recording</legend>
        <p className="mt-1 text-xs text-slate-500">
          Optional. Choose video or audio — applicants cannot be asked for both.
        </p>

        <div className="mt-4 space-y-4">
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              name="loomVideoRequired"
              checked={loomRequired}
              onChange={(e) => (e.target.checked ? enableVideo() : setLoomRequired(false))}
              className="mt-0.5 rounded border-slate-300 text-brand-600"
            />
            <span>
              Video introduction (Loom link)
              <span className="mt-0.5 block text-xs font-normal text-slate-500">
                Applicants paste a Loom share link on the apply form.
              </span>
            </span>
          </label>

          {loomRequired && (
            <div className="ml-7">
              <label htmlFor="loomVideoInstructions" className="block text-sm font-medium text-slate-700">
                Instructions for applicants
              </label>
              <textarea
                id="loomVideoInstructions"
                name="loomVideoInstructions"
                rows={3}
                value={loomInstructions}
                onChange={(e) => setLoomInstructions(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {state.errors?.loomVideoInstructions && (
                <p className="mt-1 text-sm text-red-600">{state.errors.loomVideoInstructions}</p>
              )}
            </div>
          )}

          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              name="audioRecordingRequired"
              checked={audioRequired}
              onChange={(e) => (e.target.checked ? enableAudio() : setAudioRequired(false))}
              className="mt-0.5 rounded border-slate-300 text-brand-600"
            />
            <span>
              Audio introduction (in-browser recording)
              <span className="mt-0.5 block text-xs font-normal text-slate-500">
                Applicants record audio in the browser and upload the file with their application.
              </span>
            </span>
          </label>

          {audioRequired && (
            <div className="ml-7">
              <label htmlFor="audioRecordingMaxMinutes" className="block text-sm font-medium text-slate-700">
                Maximum length
              </label>
              <select
                id="audioRecordingMaxMinutes"
                name="audioRecordingMaxMinutes"
                value={audioMaxMinutes}
                onChange={(e) => setAudioMaxMinutes(Number(e.target.value) as AudioRecordingLength)}
                className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {AUDIO_RECORDING_LENGTHS.map((mins) => (
                  <option key={mins} value={mins}>
                    {mins} minute{mins === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
              {state.errors?.audioRecordingMaxMinutes && (
                <p className="mt-1 text-sm text-red-600">{state.errors.audioRecordingMaxMinutes}</p>
              )}
              <label htmlFor="audioRecordingInstructions" className="mt-4 block text-sm font-medium text-slate-700">
                Instructions for applicants
              </label>
              <textarea
                id="audioRecordingInstructions"
                name="audioRecordingInstructions"
                rows={3}
                value={audioInstructions}
                onChange={(e) => setAudioInstructions(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <p className="mt-1 text-xs text-slate-500">
                Shown on the apply page above the recorder. Tell applicants what to cover in their
                recording.
              </p>
              {state.errors?.audioRecordingInstructions && (
                <p className="mt-1 text-sm text-red-600">{state.errors.audioRecordingInstructions}</p>
              )}
            </div>
          )}
        </div>

        {state.errors?.audioRecordingRequired && (
          <p className="mt-2 text-sm text-red-600">{state.errors.audioRecordingRequired}</p>
        )}
      </fieldset>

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
