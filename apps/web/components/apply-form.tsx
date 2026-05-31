"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { questionFieldName, type ApplicationQuestion } from "@jobbersoft/shared/job-question";
import { AudioRecorder } from "@/components/audio-recorder";
import { LocationFields } from "@/components/location-fields";
import { ApplicationLanguageLevels } from "@/components/application-language-levels";
import type { JobLanguageRequirement } from "@jobbersoft/shared/job-languages";
import { jobLanguageLabel, languageLevelFieldName } from "@jobbersoft/shared/job-languages";

type ApplyFormProps = {
  jobSlug: string;
  jobTitle: string;
  questions: ApplicationQuestion[];
  loomVideoRequired?: boolean;
  loomVideoInstructions?: string | null;
  audioRecordingRequired?: boolean;
  audioRecordingMaxMinutes?: number | null;
  audioRecordingInstructions?: string | null;
  requiredLanguages?: JobLanguageRequirement[];
};

type FieldErrors = Record<string, string>;

const inputClass = (err?: string) =>
  `mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500 ${
    err ? "border-red-400" : "border-slate-300"
  }`;

function QuestionField({
  question,
  error,
}: {
  question: ApplicationQuestion;
  error?: string;
}) {
  const name = questionFieldName(question.id);

  switch (question.type) {
    case "YES_NO":
      return (
        <fieldset>
          <legend className="block text-sm font-medium text-slate-700">
            {question.label}
            {question.required && <span className="text-red-500"> *</span>}
          </legend>
          <div className="mt-2 flex gap-6">
            {["Yes", "No"].map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name={name}
                  value={option}
                  required={question.required}
                  className="border-slate-300 text-brand-600"
                />
                {option}
              </label>
            ))}
          </div>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </fieldset>
      );

    case "SELECT":
      return (
        <div>
          <label htmlFor={name} className="block text-sm font-medium text-slate-700">
            {question.label}
            {question.required && <span className="text-red-500"> *</span>}
          </label>
          <select
            id={name}
            name={name}
            required={question.required}
            defaultValue=""
            className={inputClass(error)}
          >
            <option value="" disabled>
              Select an option
            </option>
            {question.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      );

    case "MULTI_SELECT":
      return (
        <fieldset>
          <legend className="block text-sm font-medium text-slate-700">
            {question.label}
            {question.required && <span className="text-red-500"> *</span>}
          </legend>
          <div className="mt-2 space-y-2">
            {question.options.map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name={name}
                  value={option}
                  className="rounded border-slate-300 text-brand-600"
                />
                {option}
              </label>
            ))}
          </div>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </fieldset>
      );

    case "TEXTAREA":
      return (
        <div>
          <label htmlFor={name} className="block text-sm font-medium text-slate-700">
            {question.label}
            {question.required && <span className="text-red-500"> *</span>}
          </label>
          <textarea
            id={name}
            name={name}
            rows={4}
            required={question.required}
            className={inputClass(error)}
          />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      );

    default:
      return (
        <div>
          <label htmlFor={name} className="block text-sm font-medium text-slate-700">
            {question.label}
            {question.required && <span className="text-red-500"> *</span>}
          </label>
          <input
            id={name}
            name={name}
            type="text"
            required={question.required}
            className={inputClass(error)}
          />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      );
  }
}

export function ApplyForm({
  jobSlug,
  jobTitle,
  questions,
  loomVideoRequired = false,
  loomVideoInstructions,
  audioRecordingRequired = false,
  audioRecordingMaxMinutes = 2,
  audioRecordingInstructions,
  requiredLanguages = [],
}: ApplyFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    setSubmitting(true);

    if (audioRecordingRequired && !audioFile) {
      setErrors({ audioRecording: "Please record your audio introduction" });
      setSubmitting(false);
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    if (requiredLanguages.length > 0) {
      const raw = formData.get("languageLevelsJson");
      let parsed: unknown[] = [];
      if (typeof raw === "string" && raw.trim()) {
        try {
          parsed = JSON.parse(raw) as unknown[];
        } catch {
          parsed = [];
        }
      }
      if (parsed.length !== requiredLanguages.length) {
        const languageErrors: FieldErrors = {
          languageLevelsJson: "Select your level for each required language",
        };
        for (const requirement of requiredLanguages) {
          const hasLevel = parsed.some(
            (item) =>
              typeof item === "object" &&
              item !== null &&
              "language" in item &&
              (item as { language: string }).language === requirement.language,
          );
          if (!hasLevel) {
            languageErrors[languageLevelFieldName(requirement.language)] =
              `Select your ${jobLanguageLabel(requirement.language)} level`;
          }
        }
        setErrors(languageErrors);
        setSubmitting(false);
        return;
      }
    }

    formData.set("jobSlug", jobSlug);
    if (audioFile) {
      formData.set("audioRecording", audioFile);
    }

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        } else {
          setFormError(data.error ?? "Something went wrong. Please try again.");
        }
        return;
      }

      router.push(`/careers/${jobSlug}/apply/success`);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function field(name: string, label: string, opts?: { required?: boolean; type?: string }) {
    const err = errors[name];
    return (
      <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-700">
          {label}
          {opts?.required && <span className="text-red-500"> *</span>}
        </label>
        <input
          id={name}
          name={name}
          type={opts?.type ?? "text"}
          required={opts?.required}
          className={inputClass(err)}
        />
        {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-sm text-slate-600">
        Applying for <strong>{jobTitle}</strong>
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        {field("firstName", "First name", { required: true })}
        {field("lastName", "Last name", { required: true })}
      </div>
      {field("email", "Email", { required: true, type: "email" })}
      <LocationFields
        countryError={errors.country}
        cityError={errors.city}
        phoneError={errors.phone}
      />
      <div>
        <label htmlFor="linkedinUrl" className="block text-sm font-medium text-slate-700">
          LinkedIn profile <span className="text-red-500"> *</span>
        </label>
        <input
          id="linkedinUrl"
          name="linkedinUrl"
          type="text"
          required
          placeholder="https://www.linkedin.com/in/yourname"
          className={inputClass(errors.linkedinUrl)}
        />
        <p className="mt-1 text-xs text-slate-500">
          Your public profile link (linkedin.com/in/…). Company or job links are not accepted.
        </p>
        {errors.linkedinUrl && (
          <p className="mt-1 text-sm text-red-600">{errors.linkedinUrl}</p>
        )}
      </div>

      {requiredLanguages.length > 0 && (
        <ApplicationLanguageLevels
          requiredLanguages={requiredLanguages}
          error={errors.languageLevelsJson}
          fieldErrors={errors}
        />
      )}

      <div>
        <label htmlFor="coverLetter" className="block text-sm font-medium text-slate-700">
          Cover letter / message
        </label>
        <textarea
          id="coverLetter"
          name="coverLetter"
          rows={4}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500"
        />
        {errors.coverLetter && (
          <p className="mt-1 text-sm text-red-600">{errors.coverLetter}</p>
        )}
      </div>

      {loomVideoRequired && (
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-800">Video introduction</h2>
          {loomVideoInstructions && (
            <p className="whitespace-pre-wrap text-sm text-slate-600">{loomVideoInstructions}</p>
          )}
          <div>
            <label htmlFor="loomVideoUrl" className="block text-sm font-medium text-slate-700">
              Loom share link <span className="text-red-500"> *</span>
            </label>
            <input
              id="loomVideoUrl"
              name="loomVideoUrl"
              type="url"
              required
              placeholder="https://www.loom.com/share/..."
              className={inputClass(errors.loomVideoUrl)}
            />
            <p className="mt-1 text-xs text-slate-500">
              Record on{" "}
              <a
                href="https://www.loom.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 hover:underline"
              >
                loom.com
              </a>
              , click Share, and paste the link here.
            </p>
            {errors.loomVideoUrl && (
              <p className="mt-1 text-sm text-red-600">{errors.loomVideoUrl}</p>
            )}
          </div>
        </div>
      )}

      {audioRecordingRequired && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-800">Audio introduction</h2>
          {audioRecordingInstructions && (
            <p className="whitespace-pre-wrap text-sm text-slate-600">{audioRecordingInstructions}</p>
          )}
          <p className="text-sm text-slate-600">
            Record in your browser (max {audioRecordingMaxMinutes ?? 2} min).
          </p>
          <AudioRecorder
            maxMinutes={audioRecordingMaxMinutes ?? 2}
            onRecordingChange={setAudioFile}
            error={errors.audioRecording}
          />
        </div>
      )}

      {questions.length > 0 && (
        <div className="space-y-4 border-t border-slate-200 pt-5">
          <h2 className="text-sm font-semibold text-slate-800">Additional questions</h2>
          {questions.map((q) => (
            <QuestionField
              key={q.id}
              question={q}
              error={errors[questionFieldName(q.id)]}
            />
          ))}
        </div>
      )}

      <div>
        <label htmlFor="resume" className="block text-sm font-medium text-slate-700">
          Resume (PDF) <span className="text-red-500"> *</span>
        </label>
        <input
          id="resume"
          name="resume"
          type="file"
          accept="application/pdf,.pdf"
          required
          className={`mt-1 w-full text-sm ${errors.resume ? "text-red-600" : ""}`}
        />
        <p className="mt-1 text-xs text-slate-500">PDF only, max 5 MB</p>
        {errors.resume && <p className="mt-1 text-sm text-red-600">{errors.resume}</p>}
      </div>

      {formError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-brand-600 px-6 py-3 font-medium text-white transition hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
      >
        {submitting ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}
