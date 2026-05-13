import { z } from "zod";

const cleanString = z.string().trim().default("");

export const smartNoteContentSchema = z.object({
  summary: cleanString,
  keyTakeaways: z.array(cleanString).default([]),
  importantTerms: z
    .array(
      z.object({
        term: cleanString,
        meaning: cleanString,
      })
    )
    .default([]),
  vocabulary: z
    .array(
      z.object({
        word: cleanString,
        meaning: cleanString,
        example: cleanString,
      })
    )
    .default([]),
  commonMistakes: z.array(cleanString).default([]),
  homeworkRecap: cleanString,
  fiveMinuteRevision: z.array(cleanString).default([]),
  flashcards: z
    .array(
      z.object({
        front: cleanString,
        back: cleanString,
      })
    )
    .default([]),
  quiz: z
    .array(
      z.object({
        question: cleanString,
        options: z.array(cleanString).max(6).default([]),
        answer: cleanString,
        explanation: cleanString,
      })
    )
    .default([]),
  teacherReviewNote: cleanString,
});

export type SmartNoteContent = z.infer<typeof smartNoteContentSchema>;

export const SMART_NOTES_DISCLAIMER =
  "AI-generated study support. Reviewed by your teacher.";

export const emptySmartNoteContent: SmartNoteContent = {
  summary: "",
  keyTakeaways: [],
  importantTerms: [],
  vocabulary: [],
  commonMistakes: [],
  homeworkRecap: "",
  fiveMinuteRevision: [],
  flashcards: [],
  quiz: [],
  teacherReviewNote: "Please review this material with your teacher.",
};

export function parseSmartNoteContent(value: unknown): SmartNoteContent {
  const parsed = smartNoteContentSchema.safeParse(value);
  return parsed.success ? parsed.data : emptySmartNoteContent;
}

export function sanitizeSmartNoteContent(
  content: SmartNoteContent
): SmartNoteContent {
  const parsed = smartNoteContentSchema.parse(content);

  return {
    summary: parsed.summary,
    keyTakeaways: parsed.keyTakeaways.filter(Boolean),
    importantTerms: parsed.importantTerms.filter(
      (term) => term.term || term.meaning
    ),
    vocabulary: parsed.vocabulary.filter(
      (item) => item.word || item.meaning || item.example
    ),
    commonMistakes: parsed.commonMistakes.filter(Boolean),
    homeworkRecap: parsed.homeworkRecap,
    fiveMinuteRevision: parsed.fiveMinuteRevision.filter(Boolean),
    flashcards: parsed.flashcards.filter((card) => card.front || card.back),
    quiz: parsed.quiz.filter((item) => item.question),
    teacherReviewNote:
      parsed.teacherReviewNote ||
      "Please confirm this explanation with your teacher.",
  };
}
