import "server-only";

import { getEnv } from "@/lib/env";
import {
  type SmartNoteContent,
  sanitizeSmartNoteContent,
  smartNoteContentSchema,
} from "@/lib/smart-notes";

const GEMINI_MODEL = "gemini-1.5-flash";

export class SmartNotesGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SmartNotesGenerationError";
  }
}

type GenerateSmartNotesInput = {
  sourceText: string;
  courseTitle: string;
  sessionTitle?: string | null;
  teacherNotes?: string | null;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

function buildPrompt({
  sourceText,
  courseTitle,
  sessionTitle,
  teacherNotes,
}: GenerateSmartNotesInput): string {
  return `
You are QuranLearn Smart Notes, a careful study-support assistant for an Islamic EdTech platform.

Create structured revision notes only from the teacher-provided source text below.
Do not invent religious rulings, do not issue fatwas, and do not add claims that are not supported by the source.
If the source is unclear, sensitive, or could be a religious ruling, include "Please confirm this explanation with your teacher." in the relevant fields.
The teacher will review and edit before publishing to students.

Return only valid JSON with this exact shape:
{
  "summary": "string",
  "keyTakeaways": ["string"],
  "importantTerms": [{ "term": "string", "meaning": "string" }],
  "vocabulary": [{ "word": "string", "meaning": "string", "example": "string" }],
  "commonMistakes": ["string"],
  "homeworkRecap": "string",
  "fiveMinuteRevision": ["string"],
  "flashcards": [{ "front": "string", "back": "string" }],
  "quiz": [{ "question": "string", "options": ["string", "string", "string", "string"], "answer": "string", "explanation": "string" }],
  "teacherReviewNote": "string"
}

Course: ${courseTitle}
Session: ${sessionTitle || "Course-level note"}
Teacher note context: ${teacherNotes || "None"}

Teacher-provided source:
${sourceText}
`.trim();
}

function extractTextFromGeminiResponse(payload: GeminiResponse): string {
  return (
    payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim() || ""
  );
}

function extractJsonText(rawText: string): string {
  const withoutFence = rawText
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const firstBrace = withoutFence.indexOf("{");
  const lastBrace = withoutFence.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return withoutFence;
  }

  return withoutFence.slice(firstBrace, lastBrace + 1);
}

function parseGeneratedJson(rawText: string): SmartNoteContent {
  const jsonText = extractJsonText(rawText);

  try {
    return sanitizeSmartNoteContent(
      smartNoteContentSchema.parse(JSON.parse(jsonText))
    );
  } catch {
    const repaired = jsonText
      .replace(/,\s*}/g, "}")
      .replace(/,\s*]/g, "]");

    try {
      return sanitizeSmartNoteContent(
        smartNoteContentSchema.parse(JSON.parse(repaired))
      );
    } catch {
      throw new SmartNotesGenerationError(
        "AI returned notes in an unexpected format. Please try again."
      );
    }
  }
}

export async function generateSmartNotesFromSource(
  input: GenerateSmartNotesInput
): Promise<SmartNoteContent> {
  const apiKey = getEnv().GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new SmartNotesGenerationError("AI generation is not configured yet.");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: buildPrompt(input) }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          topP: 0.8,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!response.ok) {
    throw new SmartNotesGenerationError(
      "AI generation could not be completed right now."
    );
  }

  const payload = (await response.json()) as GeminiResponse;
  const generatedText = extractTextFromGeminiResponse(payload);

  if (!generatedText) {
    throw new SmartNotesGenerationError(
      "AI generation returned an empty response. Please try again."
    );
  }

  return parseGeneratedJson(generatedText);
}
