import { z } from "zod";
import { OPTION_QUESTION_TYPES, QUESTION_TYPES } from "../job-question";

export {
  QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
  OPTION_QUESTION_TYPES,
  type QuestionType,
  type JobQuestionInput,
  type ApplicationAnswers,
  type ApplicationQuestion,
  parseQuestionOptions,
  serializeQuestionOptions,
  questionFieldName,
  parseApplicationAnswers,
  parseAnswersJson,
  formatAnswerForDisplay,
} from "../job-question";

export const jobQuestionSchema = z
  .object({
    label: z.string().min(1, "Question text is required").max(500),
    type: z.enum(QUESTION_TYPES).default("TEXT"),
    required: z.boolean().default(false),
    options: z.array(z.string().min(1).max(200)).default([]),
  })
  .superRefine((q, ctx) => {
    if (OPTION_QUESTION_TYPES.includes(q.type)) {
      if (q.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Add at least 2 options (one per line)",
          path: ["options"],
        });
      }
    }
  });

export const jobQuestionsSchema = z
  .array(jobQuestionSchema)
  .max(20, "Maximum 20 questions per job");
