"use client";

import { useState } from "react";
import {
  JOB_LANGUAGES_SORTED,
  LANGUAGE_LEVELS,
  LANGUAGE_LEVEL_LABELS,
  type JobLanguageRequirement,
} from "@jobbersoft/shared/job-languages";

type LanguageDraft = JobLanguageRequirement & { key: string };

type JobLanguagesEditorProps = {
  defaultLanguages?: JobLanguageRequirement[];
  error?: string;
};

function toDrafts(languages: JobLanguageRequirement[]): LanguageDraft[] {
  return languages.map((item) => ({ ...item, key: crypto.randomUUID() }));
}

export function JobLanguagesEditor({ defaultLanguages = [], error }: JobLanguagesEditorProps) {
  const [languages, setLanguages] = useState<LanguageDraft[]>(() => toDrafts(defaultLanguages));

  function addLanguage() {
    const used = new Set(languages.map((item) => item.language));
    const nextLanguage = JOB_LANGUAGES_SORTED.find(({ code }) => !used.has(code))?.code ?? "en";
    setLanguages([
      ...languages,
      { key: crypto.randomUUID(), language: nextLanguage, level: "PROFESSIONAL" },
    ]);
  }

  function updateLanguage(key: string, patch: Partial<JobLanguageRequirement>) {
    setLanguages(
      languages.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  }

  function removeLanguage(key: string) {
    setLanguages(languages.filter((item) => item.key !== key));
  }

  const serialized = JSON.stringify(
    languages.map(({ language, level }) => ({ language, level })),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-slate-700">Language requirements</h3>
          <p className="text-xs text-slate-500">
            Optional. Specify preferred languages and minimum proficiency levels.
          </p>
        </div>
        <button
          type="button"
          onClick={addLanguage}
          disabled={languages.length >= 10}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          + Add language
        </button>
      </div>

      {languages.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
          No language requirements yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {languages.map((item, index) => {
            const usedElsewhere = new Set(
              languages.filter((entry) => entry.key !== item.key).map((entry) => entry.language),
            );

            return (
              <li
                key={item.key}
                className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto]"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Language {index + 1}
                  </label>
                  <select
                    value={item.language}
                    onChange={(e) =>
                      updateLanguage(item.key, {
                        language: e.target.value as JobLanguageRequirement["language"],
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {JOB_LANGUAGES_SORTED.map(({ code, label }) => (
                      <option key={code} value={code} disabled={usedElsewhere.has(code)}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Proficiency level</label>
                  <select
                    value={item.level}
                    onChange={(e) =>
                      updateLanguage(item.key, {
                        level: e.target.value as JobLanguageRequirement["level"],
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {LANGUAGE_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {LANGUAGE_LEVEL_LABELS[level]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => removeLanguage(item.key)}
                    className="rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <input type="hidden" name="languagesJson" value={serialized} readOnly />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
