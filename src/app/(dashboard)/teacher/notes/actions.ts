"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireCourseOwnership, requireFreshUser } from "@/lib/auth-helpers";
import { isValidSafeUrl, normalizeOptionalSafeUrl } from "@/lib/url-validation";

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .optional()
  .default("")
  .refine((value) => !value || isValidSafeUrl(value), {
    message: "Attachment URL must be a safe https link.",
  });

const createSchema = z.object({
  courseId: z.string().min(1),
  sessionId: z.string().optional(),
  title: z.string().min(3).max(200),
  content: z.string().min(1).max(20000),
  fileUrl: safeUrlSchema,
  visibility: z.enum(["PRIVATE", "COURSE", "PUBLIC"]),
});

const updateSchema = createSchema.omit({ courseId: true, sessionId: true });

export async function createNote(input: unknown) {
  const session = await requireFreshUser();
  const authorId = session.user.id;

  const validated = createSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid note data" };

  const { courseId, sessionId, title, content, fileUrl, visibility } =
    validated.data;

  // Verify teacher owns the course
  await requireCourseOwnership(courseId);

  // If sessionId provided, verify it belongs to this course
  if (sessionId) {
    const classSession = await db.classSession.findFirst({
      where: { id: sessionId, courseId },
    });
    if (!classSession) return { error: "Session not found in this course" };
  }

  const note = await db.note.create({
    data: {
      authorId,
      courseId,
      sessionId: sessionId || null,
      title,
      content,
      fileUrl: normalizeOptionalSafeUrl(fileUrl),
      visibility,
    },
  });

  revalidatePath(`/teacher/courses/${courseId}`);
  revalidatePath(`/student/courses/${courseId}`);
  revalidatePath("/student/notes");

  return { success: true, noteId: note.id };
}

export async function updateNote(noteId: string, input: unknown) {
  const session = await requireFreshUser();
  const userId = session.user.id;

  const validated = updateSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid note data" };

  const note = await db.note.findUnique({
    where: { id: noteId },
    select: { authorId: true, courseId: true },
  });

  if (!note) return { error: "Note not found" };
  if (note.authorId !== userId) return { error: "You can only edit your own notes" };

  await db.note.update({
    where: { id: noteId },
    data: {
      title: validated.data.title,
      content: validated.data.content,
      fileUrl: normalizeOptionalSafeUrl(validated.data.fileUrl),
      visibility: validated.data.visibility,
    },
  });

  revalidatePath(`/teacher/courses/${note.courseId}`);
  revalidatePath(`/student/courses/${note.courseId}`);
  revalidatePath("/student/notes");

  return { success: true };
}

export async function deleteNote(noteId: string) {
  const session = await requireFreshUser();
  const userId = session.user.id;
  const role = session.user.role;

  const note = await db.note.findUnique({
    where: { id: noteId },
    select: { authorId: true, courseId: true },
  });

  if (!note) return { error: "Note not found" };

  const isOwner = note.authorId === userId;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  if (!isOwner && !isAdmin) return { error: "You can only delete your own notes" };

  await db.note.delete({ where: { id: noteId } });

  revalidatePath(`/teacher/courses/${note.courseId}`);
  revalidatePath(`/student/courses/${note.courseId}`);
  revalidatePath("/student/notes");

  return { success: true };
}
