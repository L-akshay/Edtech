"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireCourseOwnership, requireTeacher } from "@/lib/auth-helpers";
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

const noteBaseSchema = z.object({
  courseId: z.string().min(1),
  sessionId: z.string().optional(),
  title: z.string().min(3).max(200),
  content: z.string().trim().max(20000).optional().default(""),
  fileUrl: safeUrlSchema,
  visibility: z.enum(["PRIVATE", "COURSE", "PUBLIC"]),
});

const createSchema = noteBaseSchema.superRefine((value, ctx) => {
  if (!value.content && !value.fileUrl) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["content"],
      message: "Add note content or a resource link.",
    });
  }
});

const updateSchema = noteBaseSchema
  .omit({ courseId: true, sessionId: true })
  .superRefine((value, ctx) => {
    if (!value.content && !value.fileUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["content"],
        message: "Add note content or a resource link.",
      });
    }
  });

export async function createNote(input: unknown) {
  const session = await requireTeacher();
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
  revalidatePath("/teacher/notes");
  revalidatePath(`/student/courses/${courseId}`);
  revalidatePath("/student/notes");

  return { success: true, noteId: note.id };
}

export async function updateNote(noteId: string, input: unknown) {
  const session = await requireTeacher();
  const userId = session.user.id;

  const validated = updateSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid note data" };

  const note = await db.note.findUnique({
    where: { id: noteId },
    select: { authorId: true, courseId: true },
  });

  if (!note) return { error: "Note not found" };
  if (note.authorId !== userId) return { error: "You can only edit your own notes" };
  if (!note.courseId) return { error: "This note is not linked to a course" };

  await requireCourseOwnership(note.courseId);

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
  revalidatePath("/teacher/notes");
  revalidatePath(`/student/courses/${note.courseId}`);
  revalidatePath("/student/notes");

  return { success: true };
}

export async function deleteNote(noteId: string) {
  const session = await requireTeacher();
  const userId = session.user.id;

  const note = await db.note.findUnique({
    where: { id: noteId },
    select: { authorId: true, courseId: true },
  });

  if (!note) return { error: "Note not found" };

  if (note.authorId !== userId) return { error: "You can only delete your own notes" };
  if (!note.courseId) return { error: "This note is not linked to a course" };

  await requireCourseOwnership(note.courseId);

  await db.note.delete({ where: { id: noteId } });

  revalidatePath(`/teacher/courses/${note.courseId}`);
  revalidatePath("/teacher/notes");
  revalidatePath(`/student/courses/${note.courseId}`);
  revalidatePath("/student/notes");

  return { success: true };
}
