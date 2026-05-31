import { z } from "zod";

export const LANGUAGE_LEVELS = [
  "NATIVE",
  "FLUENT",
  "PROFESSIONAL",
  "LIMITED",
  "ELEMENTARY",
] as const;

export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];

export const LANGUAGE_LEVEL_LABELS: Record<LanguageLevel, string> = {
  NATIVE: "Native",
  FLUENT: "Fluent",
  PROFESSIONAL: "Professional working",
  LIMITED: "Limited working",
  ELEMENTARY: "Elementary",
};

export const JOB_LANGUAGE_CODES = [
  "en",
  "es",
  "fr",
  "de",
  "pt",
  "it",
  "nl",
  "pl",
  "ru",
  "zh",
  "ja",
  "ko",
  "ar",
  "hi",
  "tr",
  "sv",
  "no",
  "da",
  "fi",
  "cs",
  "ro",
  "uk",
  "vi",
  "th",
  "id",
  "he",
  "el",
  "hu",
  "ms",
  "bn",
] as const;

export type JobLanguageCode = (typeof JOB_LANGUAGE_CODES)[number];

export const JOB_LANGUAGE_LABELS: Record<JobLanguageCode, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  pt: "Portuguese",
  it: "Italian",
  nl: "Dutch",
  pl: "Polish",
  ru: "Russian",
  zh: "Chinese (Mandarin)",
  ja: "Japanese",
  ko: "Korean",
  ar: "Arabic",
  hi: "Hindi",
  tr: "Turkish",
  sv: "Swedish",
  no: "Norwegian",
  da: "Danish",
  fi: "Finnish",
  cs: "Czech",
  ro: "Romanian",
  uk: "Ukrainian",
  vi: "Vietnamese",
  th: "Thai",
  id: "Indonesian",
  he: "Hebrew",
  el: "Greek",
  hu: "Hungarian",
  ms: "Malay",
  bn: "Bengali",
};

export const JOB_LANGUAGES_SORTED = JOB_LANGUAGE_CODES.map((code) => ({
  code,
  label: JOB_LANGUAGE_LABELS[code],
})).sort((a, b) => a.label.localeCompare(b.label));

export const jobLanguageRequirementSchema = z.object({
  language: z.enum(JOB_LANGUAGE_CODES, {
    errorMap: () => ({ message: "Select a language" }),
  }),
  level: z.enum(LANGUAGE_LEVELS, {
    errorMap: () => ({ message: "Select a proficiency level" }),
  }),
});

export type JobLanguageRequirement = z.infer<typeof jobLanguageRequirementSchema>;

export const jobLanguagesSchema = z
  .array(jobLanguageRequirementSchema)
  .max(10, "Too many language requirements (max 10)")
  .superRefine((items, ctx) => {
    const seen = new Set<string>();
    for (const [index, item] of items.entries()) {
      if (seen.has(item.language)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Each language can only be added once",
          path: [index, "language"],
        });
      }
      seen.add(item.language);
    }
  });

export function jobLanguageLabel(code: string): string {
  return JOB_LANGUAGE_LABELS[code as JobLanguageCode] ?? code;
}

export function languageLevelLabel(level: string): string {
  return LANGUAGE_LEVEL_LABELS[level as LanguageLevel] ?? level;
}

export function formatJobLanguageRequirement(item: JobLanguageRequirement): string {
  return `${jobLanguageLabel(item.language)} (${languageLevelLabel(item.level)})`;
}

export function formatJobLanguagesDisplay(languages: JobLanguageRequirement[]): string {
  return languages.map(formatJobLanguageRequirement).join(" · ");
}

export function parseJobLanguagesJson(raw: unknown): JobLanguageRequirement[] | null {
  if (typeof raw !== "string" || !raw.trim()) return null;

  try {
    const parsed = jobLanguagesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function loadStoredJobLanguages(languagesJson: string | null | undefined): JobLanguageRequirement[] {
  if (!languagesJson?.trim()) return [];
  try {
    const parsed = jobLanguagesSchema.safeParse(JSON.parse(languagesJson));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export const applicationLanguageLevelSchema = z.object({
  language: z.enum(JOB_LANGUAGE_CODES),
  level: z.enum(LANGUAGE_LEVELS, {
    errorMap: () => ({ message: "Select your proficiency level" }),
  }),
});

export type ApplicationLanguageLevel = z.infer<typeof applicationLanguageLevelSchema>;

export function languageLevelFieldName(language: string): string {
  return `languageLevel_${language}`;
}

export function parseApplicationLanguageLevelsInput(
  raw: unknown,
  requiredLanguages: JobLanguageRequirement[],
): { levels: ApplicationLanguageLevel[]; fieldErrors: Record<string, string> } {
  if (requiredLanguages.length === 0) {
    return { levels: [], fieldErrors: {} };
  }

  let parsedRaw: unknown;
  if (typeof raw === "string" && raw.trim()) {
    try {
      parsedRaw = JSON.parse(raw);
    } catch {
      return {
        levels: [],
        fieldErrors: { languageLevelsJson: "Invalid language selections" },
      };
    }
  } else {
    parsedRaw = [];
  }

  const fieldErrors: Record<string, string> = {};
  const parsed = z.array(applicationLanguageLevelSchema).safeParse(parsedRaw);
  if (!parsed.success) {
    return {
      levels: [],
      fieldErrors: { languageLevelsJson: "Select your level for each required language" },
    };
  }

  const levels: ApplicationLanguageLevel[] = [];
  for (const requirement of requiredLanguages) {
    const match = parsed.data.find((item) => item.language === requirement.language);
    if (!match) {
      fieldErrors[languageLevelFieldName(requirement.language)] =
        `Select your ${jobLanguageLabel(requirement.language)} level`;
      continue;
    }
    levels.push(match);
  }

  return { levels, fieldErrors };
}

export function formatApplicationLanguageLevel(item: ApplicationLanguageLevel): string {
  return `${jobLanguageLabel(item.language)} (${languageLevelLabel(item.level)})`;
}

export function loadStoredApplicationLanguageLevels(
  languageLevelsJson: string | null | undefined,
): ApplicationLanguageLevel[] {
  if (!languageLevelsJson?.trim()) return [];
  try {
    const parsed = z.array(applicationLanguageLevelSchema).safeParse(JSON.parse(languageLevelsJson));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}
