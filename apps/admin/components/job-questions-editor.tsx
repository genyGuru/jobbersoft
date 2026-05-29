"use client";

import {
  QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
  OPTION_QUESTION_TYPES,
  type JobQuestionInput,
  type QuestionType,
} from "@jobbersoft/shared/job-question";

type QuestionDraft = JobQuestionInput & { key: string };

type JobQuestionsEditorProps = {
  questions: QuestionDraft[];
  onChange: (questions: QuestionDraft[]) => void;
  error?: string;
};

function defaultOptionsForType(type: QuestionType): string[] {
  if (OPTION_QUESTION_TYPES.includes(type)) {
    return ["Option 1", "Option 2"];
  }
  return [];
}

export function JobQuestionsEditor({ questions, onChange, error }: JobQuestionsEditorProps) {
  function addQuestion() {
    onChange([
      ...questions,
      { key: crypto.randomUUID(), label: "", type: "TEXT", required: false, options: [] },
    ]);
  }

  function updateQuestion(key: string, patch: Partial<JobQuestionInput>) {
    onChange(
      questions.map((q) => {
        if (q.key !== key) return q;
        const next = { ...q, ...patch };
        if (patch.type && patch.type !== q.type) {
          next.options = defaultOptionsForType(patch.type);
        }
        return next;
      }),
    );
  }

  function removeQuestion(key: string) {
    onChange(questions.filter((q) => q.key !== key));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-slate-700">Application questions</h3>
          <p className="text-xs text-slate-500">Optional extra questions for candidates.</p>
        </div>
        <button
          type="button"
          onClick={addQuestion}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
        >
          + Add question
        </button>
      </div>

      {questions.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
          No custom questions yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {questions.map((q, index) => (
            <li
              key={q.key}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Question {index + 1}</span>
                <button
                  type="button"
                  onClick={() => removeQuestion(q.key)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
              <input
                type="text"
                value={q.label}
                onChange={(e) => updateQuestion(q.key, { label: e.target.value })}
                placeholder="e.g. Are you authorized to work in the US?"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <span>Answer type</span>
                  <select
                    value={q.type}
                    onChange={(e) =>
                      updateQuestion(q.key, { type: e.target.value as QuestionType })
                    }
                    className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {QUESTION_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(e) => updateQuestion(q.key, { required: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  Required
                </label>
              </div>
              {OPTION_QUESTION_TYPES.includes(q.type) && (
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Options (one per line)
                  </label>
                  <textarea
                    value={(q.options ?? []).join("\n")}
                    onChange={(e) =>
                      updateQuestion(q.key, {
                        options: e.target.value
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean),
                      })
                    }
                    rows={4}
                    placeholder={"Remote\nHybrid\nOn-site"}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export type { QuestionDraft };

export function toQuestionDrafts(questions: JobQuestionInput[]): QuestionDraft[] {
  return questions.map((q) => ({
    ...q,
    options: q.options ?? [],
    key: crypto.randomUUID(),
  }));
}

export function serializeQuestions(questions: QuestionDraft[]): JobQuestionInput[] {
  return questions.map(({ label, type, required, options }) => ({
    label,
    type,
    required,
    options: options ?? [],
  }));
}
