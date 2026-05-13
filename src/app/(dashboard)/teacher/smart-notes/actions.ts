"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/audit";
import { requireCourseOwnership, requireFreshUser } from "@/lib/auth-helpers";
import { generateSmartNotesFromSource, SmartNotesGenerationError } from "@/lib/ai/smartNotes";
import { consumeRateLimit } from "@/lib/rate-limit";
import {
  type SmartNoteContent,
  sanitizeSmartNoteContent,
  smartNoteContentSchema,
} from "@/lib/smart-notes";

const SMART_NOTE_GENERATION_LIMIT = 5;
const SMART_NOTE_GENERATION_WINDOW_MS = 10 * 60 * 1000;

const generateSchema = z.object({
  courseId: z.string().min(1),
  sessionId: z.string().trim().optional().default(""),
  title: z.string().trim().min(3).max(160),
  sourceText: z.string().trim().min(20).max(30000),
});

const saveEditsSchema = z.object({
  smartNoteId: z.string().min(1),
  title: z.string().trim().min(3).max(160),
  content: smartNoteContentSchema,
});

const idSchema = z.string().min(1);

type SmartNoteActionResult =
  | {
      success: true;
      smartNoteId?: string;
      content?: SmartNoteContent;
      status?: "DRAFT" | "PUBLISHED";
    }
  | { error: string };

type AuthorizedSmartNote = {
  id: string;
  courseId: string;
  sessionId: string | null;
  teacherId: string;
  status: "DRAFT" | "PUBLISHED";
};

function asJson(content: SmartNoteContent): Prisma.InputJsonValue {
  return sanitizeSmartNoteContent(content) as unknown as Prisma.InputJsonValue;
}

function revalidateSmartNotePaths(courseId: string, sessionId?: string | null) {
  revalidatePath(`/teacher/courses/${courseId}`);
  revalidatePath(`/student/courses/${courseId}`);
  revalidatePath("/student/notes");

  if (sessionId) {
    revalidatePath(`/student/sessions/${sessionId}`);
  }
}

async function getAuthorizedSmartNote(
  smartNoteId: string
): Promise<{ smartNote: AuthorizedSmartNote } | { error: string }> {
  const smartNote = await db.smartNote.findUnique({
    where: { id: smartNoteId },
    select: {
      id: true,
      courseId: true,
      sessionId: true,
      teacherId: true,
      status: true,
    },
  });

  if (!smartNote) {
    return { error: "Smart Note not found" as const };
  }

  await requireCourseOwnership(smartNote.courseId);
  return { smartNote };
}

export async function generateSmartNoteAction(
  input: unknown
): Promise<SmartNoteActionResult> {
  const authSession = await requireFreshUser();
  const validated = generateSchema.safeParse(input);

  if (!validated.success) {
    return { error: "Add a title and at least 20 characters of source notes." };
  }

  const { courseId, sessionId, title, sourceText } = validated.data;
  const course = await requireCourseOwnership(courseId);

  const classSession = sessionId
    ? await db.classSession.findFirst({
        where: { id: sessionId, courseId },
        select: { id: true, title: true },
      })
    : null;

  if (sessionId && !classSession) {
    return { error: "Session not found in this course." };
  }

  const rateLimit = consumeRateLimit({
    scope: "smart-notes:generate",
    identifier: authSession.user.id,
    limit: SMART_NOTE_GENERATION_LIMIT,
    windowMs: SMART_NOTE_GENERATION_WINDOW_MS,
  });

  if (!rateLimit.ok) {
    return {
      error: `Smart Notes generation is temporarily limited. Try again in ${rateLimit.retryAfterSeconds ?? 60} seconds.`,
    };
  }

  try {
    const content = await generateSmartNotesFromSource({
      sourceText,
      courseTitle: course.title,
      sessionTitle: classSession?.title,
    });

    const smartNote = await db.smartNote.create({
      data: {
        courseId,
        sessionId: classSession?.id ?? null,
        teacherId: course.teacherId,
        title,
        sourceText,
        generatedContentJson: asJson(content),
      },
    });

    await createAuditLog({
      actorId: authSession.user.id,
      eventType: "SMART_NOTE_GENERATED",
      targetType: "SMART_NOTE",
      targetId: smartNote.id,
      metadata: {
        courseId,
        sessionId: classSession?.id ?? null,
        smartNoteId: smartNote.id,
      },
    });

    revalidateSmartNotePaths(courseId, classSession?.id);

    return { success: true, smartNoteId: smartNote.id, content };
  } catch (error) {
    if (error instanceof SmartNotesGenerationError) {
      return { error: error.message };
    }

    console.error("Smart Notes generation failed:", error);
    return {
      error: "Smart Notes could not be generated right now. Please try again.",
    };
  }
}

export async function saveSmartNoteEditsAction(
  input: unknown
): Promise<SmartNoteActionResult> {
  const authSession = await requireFreshUser();
  const validated = saveEditsSchema.safeParse(input);

  if (!validated.success) {
    return { error: "Smart Note edits are invalid." };
  }

  const authorization = await getAuthorizedSmartNote(validated.data.smartNoteId);
  if (!("smartNote" in authorization)) return { error: authorization.error };

  const content = sanitizeSmartNoteContent(validated.data.content);

  await db.smartNote.update({
    where: { id: authorization.smartNote.id },
    data: {
      title: validated.data.title,
      editedContentJson: asJson(content),
    },
  });

  await createAuditLog({
    actorId: authSession.user.id,
    eventType: "SMART_NOTE_UPDATED",
    targetType: "SMART_NOTE",
    targetId: authorization.smartNote.id,
    metadata: {
      courseId: authorization.smartNote.courseId,
      sessionId: authorization.smartNote.sessionId,
      smartNoteId: authorization.smartNote.id,
    },
  });

  revalidateSmartNotePaths(
    authorization.smartNote.courseId,
    authorization.smartNote.sessionId
  );

  return { success: true, content };
}

export async function publishSmartNoteAction(
  smartNoteId: unknown
): Promise<SmartNoteActionResult> {
  const authSession = await requireFreshUser();
  const parsedId = idSchema.safeParse(smartNoteId);
  if (!parsedId.success) return { error: "Smart Note not found" };

  const authorization = await getAuthorizedSmartNote(parsedId.data);
  if (!("smartNote" in authorization)) return { error: authorization.error };

  await db.smartNote.update({
    where: { id: authorization.smartNote.id },
    data: { status: "PUBLISHED" },
  });

  await createAuditLog({
    actorId: authSession.user.id,
    eventType: "SMART_NOTE_PUBLISHED",
    targetType: "SMART_NOTE",
    targetId: authorization.smartNote.id,
    metadata: {
      courseId: authorization.smartNote.courseId,
      sessionId: authorization.smartNote.sessionId,
      smartNoteId: authorization.smartNote.id,
    },
  });

  revalidateSmartNotePaths(
    authorization.smartNote.courseId,
    authorization.smartNote.sessionId
  );

  return { success: true, status: "PUBLISHED" };
}

export async function unpublishSmartNoteAction(
  smartNoteId: unknown
): Promise<SmartNoteActionResult> {
  const authSession = await requireFreshUser();
  const parsedId = idSchema.safeParse(smartNoteId);
  if (!parsedId.success) return { error: "Smart Note not found" };

  const authorization = await getAuthorizedSmartNote(parsedId.data);
  if (!("smartNote" in authorization)) return { error: authorization.error };

  await db.smartNote.update({
    where: { id: authorization.smartNote.id },
    data: { status: "DRAFT" },
  });

  await createAuditLog({
    actorId: authSession.user.id,
    eventType: "SMART_NOTE_UNPUBLISHED",
    targetType: "SMART_NOTE",
    targetId: authorization.smartNote.id,
    metadata: {
      courseId: authorization.smartNote.courseId,
      sessionId: authorization.smartNote.sessionId,
      smartNoteId: authorization.smartNote.id,
    },
  });

  revalidateSmartNotePaths(
    authorization.smartNote.courseId,
    authorization.smartNote.sessionId
  );

  return { success: true, status: "DRAFT" };
}
