"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireCourseOwnership, requireTeacher } from "@/lib/auth-helpers";

const createSchema = z.object({
  courseId: z.string().min(1),
  sessionId: z.string().trim().optional().default(""),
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
  grade: z
    .string()
    .trim()
    .max(20)
    .regex(
      /^[A-Za-z0-9+\-/% .]*$/,
      "Grade can only contain letters, numbers, spaces, +, -, /, and %."
    )
    .optional(),
  feedback: z.string().trim().max(2000).optional(),
});

function isPastDate(value: string): boolean {
  return new Date(value).getTime() <= Date.now();
}

export async function createHomework(input: unknown) {
  await requireTeacher();

  const validated = createSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid homework data" };

  const { sessionId, courseId, title, description, dueDate } = validated.data;

  if (isPastDate(dueDate)) {
    return { error: "Homework due date must be in the future" };
  }

  await requireCourseOwnership(courseId);

  if (sessionId) {
    const classSession = await db.classSession.findFirst({
      where: { id: sessionId, courseId },
      select: { id: true },
    });

    if (!classSession) {
      return { error: "Session not found in this course" };
    }
  }

  const homework = await db.homework.create({
    data: {
      sessionId: sessionId || null,
      courseId,
      title,
      description,
      dueDate: new Date(dueDate),
    },
  });

  revalidatePath(`/teacher/courses/${courseId}`);
  revalidatePath("/teacher/assignments");
  revalidatePath(`/student/courses/${courseId}`);

  return { success: true, homeworkId: homework.id };
}

export async function updateHomework(homeworkId: string, input: unknown) {
  await requireTeacher();

  const validated = updateSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid homework data" };

  if (isPastDate(validated.data.dueDate)) {
    return { error: "Homework due date must be in the future" };
  }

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
  revalidatePath("/teacher/assignments");
  revalidatePath(`/student/courses/${homework.courseId}`);

  return { success: true };
}

export async function deleteHomework(homeworkId: string) {
  await requireTeacher();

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
  revalidatePath("/teacher/assignments");
  revalidatePath(`/student/courses/${homework.courseId}`);

  return { success: true };
}

export async function gradeSubmission(submissionId: string, input: unknown) {
  await requireTeacher();

  const validated = gradeSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid grade data" };

  const submission = await db.homeworkSubmission.findUnique({
    where: { id: submissionId },
    include: {
      homework: { select: { courseId: true, sessionId: true } },
    },
  });
  if (!submission) return { error: "Submission not found" };

  await requireCourseOwnership(submission.homework.courseId);

  const enrollment = await db.enrollment.findFirst({
    where: {
      studentId: submission.studentId,
      courseId: submission.homework.courseId,
      status: { in: ["ACTIVE", "COMPLETED"] },
      OR: [
        { status: "COMPLETED" },
        { expiresAt: null },
        { expiresAt: { gte: new Date() } },
      ],
    },
    select: { id: true },
  });

  if (!enrollment) {
    return {
      error:
        "Cannot grade a submission from a student who is not enrolled in this course",
    };
  }

  await db.homeworkSubmission.update({
    where: { id: submissionId },
    data: {
      grade: validated.data.grade ?? null,
      feedback: validated.data.feedback ?? null,
    },
  });

  revalidatePath(`/teacher/courses/${submission.homework.courseId}`);
  revalidatePath("/teacher/assignments");
  revalidatePath(`/student/courses/${submission.homework.courseId}`);
  if (submission.homework.sessionId) {
    revalidatePath(`/student/sessions/${submission.homework.sessionId}`);
  }

  return { success: true };
}
