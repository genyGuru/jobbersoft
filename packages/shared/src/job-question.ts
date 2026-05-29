export const QUESTION_TYPES = [
  "TEXT",
  "TEXTAREA",
  "YES_NO",
  "SELECT",
  "MULTI_SELECT",
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  TEXT: "Short text",
  TEXTAREA: "Long text",
  YES_NO: "Yes / No",
  SELECT: "Single choice",
  MULTI_SELECT: "Multiple choice",
};

export const OPTION_QUESTION_TYPES: QuestionType[] = ["SELECT", "MULTI_SELECT"];

export type JobQuestionInput = {
  label: string;
  type: QuestionType;
  required: boolean;
  options: string[];
};

export type ApplicationAnswers = Record<string, string>;

export type ApplicationQuestion = {
  id: string;
  label: string;
  type: string;
  required: boolean;
  options: string[];
};

export function parseQuestionOptions(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map(String).map((s) => s.trim()).filter(Boolean);
  }
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.map(String).map((s) => s.trim()).filter(Boolean);
      }
    } catch {
      return raw
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export function serializeQuestionOptions(options: string[]): string {
  return JSON.stringify(options);
}

export function questionFieldName(questionId: string): string {
  return `q_${questionId}`;
}

function isEmptyAnswer(type: string, value: string): boolean {
  if (!value) return true;
  if (type === "MULTI_SELECT") {
    try {
      const arr = JSON.parse(value) as unknown;
      return !Array.isArray(arr) || arr.length === 0;
    } catch {
      return true;
    }
  }
  return false;
}

export function parseApplicationAnswers(
  questions: ApplicationQuestion[],
  formData: FormData,
): { answers: ApplicationAnswers; fieldErrors: Record<string, string> } {
  const answers: ApplicationAnswers = {};
  const fieldErrors: Record<string, string> = {};

  for (const q of questions) {
    const field = questionFieldName(q.id);
    let value = "";

    switch (q.type) {
      case "YES_NO": {
        const raw = formData.get(field);
        value = raw === "Yes" || raw === "No" ? raw : "";
        break;
      }
      case "SELECT": {
        const raw = formData.get(field);
        value = typeof raw === "string" ? raw.trim() : "";
        if (value && q.options.length > 0 && !q.options.includes(value)) {
          fieldErrors[field] = "Select a valid option";
          continue;
        }
        break;
      }
      case "MULTI_SELECT": {
        const selected = formData
          .getAll(field)
          .map((v) => String(v).trim())
          .filter(Boolean);
        const invalid = selected.some((v) => !q.options.includes(v));
        if (invalid) {
          fieldErrors[field] = "Invalid selection";
          continue;
        }
        value = selected.length > 0 ? JSON.stringify(selected) : "";
        break;
      }
      default: {
        const raw = formData.get(field);
        value = typeof raw === "string" ? raw.trim() : "";
      }
    }

    if (q.required && isEmptyAnswer(q.type, value)) {
      fieldErrors[field] = "This field is required";
      continue;
    }

    if (value && !isEmptyAnswer(q.type, value)) {
      answers[q.id] = value;
    }
  }

  return { answers, fieldErrors };
}

export function parseAnswersJson(raw: string | null | undefined): ApplicationAnswers {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const result: ApplicationAnswers = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string") result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

export function formatAnswerForDisplay(type: string, value: string): string {
  if (!value) return "—";
  if (type === "MULTI_SELECT") {
    try {
      const arr = JSON.parse(value) as unknown;
      if (Array.isArray(arr)) return arr.map(String).join(", ");
    } catch {
      return value;
    }
  }
  return value;
}
