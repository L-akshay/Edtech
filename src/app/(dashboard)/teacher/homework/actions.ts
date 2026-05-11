"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireCourseOwnership } from "@/lib/auth-helpers";
// ─── Schemas ─────────────────────────────────────────────────────────────────

const createSchema = z.object({
  sessionId: z.string().min(1),
  courseId: z.string().min(1),
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(5000),
  dueDate: z.string().datetime(),
});

const updateSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(5000),
  dueDate: z.string().datetime(),
});

const gradeSchema = z.object({
  grade: z.string().trim().max(20).optional(),
  feedback: z.string().trim().max(2000).optional(),
});

// ─── Teacher actions ──────────────────────────────────────────────────────────

export async function createHomework(input: unknown) {
  const validated = createSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid homework data" };

  const { sessionId, courseId, title, description, dueDate } = validated.data;

  // Verify teacher owns the course
  await requireCourseOwnership(courseId);

  // Verify session belongs to this course
  const session = await db.classSession.findFirst({
    where: { id: sessionId, courseId },
  });
  if (!session) return { error: "Session not found in this course" };

  const homework = await db.homework.create({
    data: { sessionId, courseId, title, description, dueDate: new Date(dueDate) },
  });

  revalidatePath(`/teacher/courses/${courseId}`);
  revalidatePath(`/student/courses/${courseId}`);

  return { success: true, homeworkId: homework.id };
}

export async function updateHomework(homeworkId: string, input: unknown) {
  const validated = updateSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid homework data" };

  const homework = await db.homework.findUnique({
    where: { id: homeworkId },
    select: { courseId: true },
  });
  if (!homework) return { error: "Homework not found" };

  await requireCourseOwnership(homework.courseId);

  await db.homework.update({
    where: { id: homeworkId },
    data: {
      title: validated.data.title,
      description: validated.data.description,
      dueDate: new Date(validated.data.dueDate),
    },
  });

  revalidatePath(`/teacher/courses/${homework.courseId}`);
  revalidatePath(`/student/courses/${homework.courseId}`);

  return { success: true };
}

export async function deleteHomework(homeworkId: string) {
  const homework = await db.homework.findUnique({
    where: { id: homeworkId },
    select: { courseId: true },
  });
  if (!homework) return { error: "Homework not found" };

  await requireCourseOwnership(homework.courseId);

  await db.$transaction(async (tx) => {
    await tx.homeworkSubmission.deleteMany({
      where: { homeworkId },
    });

    await tx.homework.delete({ where: { id: homeworkId } });
  });

  revalidatePath(`/teacher/courses/${homework.courseId}`);
  revalidatePath(`/student/courses/${homework.courseId}`);

  return { success: true };
}

export async function gradeSubmission(submissionId: string, input: unknown) {
  const validated = gradeSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid grade data" };

  const submission = await db.homeworkSubmission.findUnique({
    where: { id: submissionId },
    include: { homework: { select: { courseId: true, sessionId: true } } },
  });
  if (!submission) return { error: "Submission not found" };

  await requireCourseOwnership(submission.homework.courseId);

  await db.homeworkSubmission.update({
    where: { id: submissionId },
    data: {
      grade: validated.data.grade ?? null,
      feedback: validated.data.feedback ?? null,
    },
  });

  revalidatePath(`/teacher/courses/${submission.homework.courseId}`);
  revalidatePath(`/student/courses/${submission.homework.courseId}`);
  revalidatePath(`/student/sessions/${submission.homework.sessionId}`);

  return { success: true };
}
