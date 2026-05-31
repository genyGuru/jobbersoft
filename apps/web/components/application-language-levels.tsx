"use client";

import { useState } from "react";
import {
  LANGUAGE_LEVELS,
  LANGUAGE_LEVEL_LABELS,
  languageLevelFieldName,
  languageLevelLabel,
  jobLanguageLabel,
  type ApplicationLanguageLevel,
  type JobLanguageRequirement,
} from "@jobbersoft/shared/job-languages";

type ApplicationLanguageLevelsProps = {
  requiredLanguages: JobLanguageRequirement[];
  error?: string;
  fieldErrors?: Record<string, string>;
};

const inputClass = (err?: string) =>
  `mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500 ${
    err ? "border-red-400" : "border-slate-300"
  }`;

export function ApplicationLanguageLevels({
  requiredLanguages,
  error,
  fieldErrors = {},
}: ApplicationLanguageLevelsProps) {
  const [levels, setLevels] = useState<Partial<Record<string, ApplicationLanguageLevel["level"]>>>({});

  function setLevel(language: ApplicationLanguageLevel["language"], level: ApplicationLanguageLevel["level"]) {
    setLevels((current) => ({ ...current, [language]: level }));
  }

  const serialized = JSON.stringify(
    requiredLanguages
      .map(({ language }) => {
        const level = levels[language];
        return level ? { language, level } : null;
      })
      .filter(Boolean),
  );

  if (requiredLanguages.length === 0) return null;

  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div>
        <h2 className="text-sm font-semibold text-slate-800">Language skills</h2>
        <p className="mt-1 text-xs text-slate-500">
          This role lists language requirements. Select your proficiency level for each.
        </p>
      </div>

      <ul className="space-y-4">
        {requiredLanguages.map((requirement) => {
          const fieldName = languageLevelFieldName(requirement.language);
          const fieldError = fieldErrors[fieldName];

          return (
            <li key={requirement.language}>
              <label htmlFor={fieldName} className="block text-sm font-medium text-slate-700">
                {jobLanguageLabel(requirement.language)}
                <span className="ml-1 font-normal text-slate-500">
                  (required: {languageLevelLabel(requirement.level)})
                </span>
                <span className="text-red-500"> *</span>
              </label>
              <select
                id={fieldName}
                value={levels[requirement.language] ?? ""}
                onChange={(e) =>
                  setLevel(
                    requirement.language,
                    e.target.value as ApplicationLanguageLevel["level"],
                  )
                }
                required
                className={inputClass(fieldError)}
              >
                <option value="" disabled>
                  Select your level
                </option>
                {LANGUAGE_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {LANGUAGE_LEVEL_LABELS[level]}
                  </option>
                ))}
              </select>
              {fieldError && <p className="mt-1 text-sm text-red-600">{fieldError}</p>}
            </li>
          );
        })}
      </ul>

      <input type="hidden" name="languageLevelsJson" value={serialized} readOnly />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
