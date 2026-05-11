"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { checkIpRateLimit } from "@/lib/rate-limit";
import { isValidSafeUrl, normalizeOptionalSafeUrl } from "@/lib/url-validation";

const submitSchema = z.object({
  homeworkId: z.string().min(1),
  content: z.string().min(1).max(10000),
  fileUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine((value) => !value || isValidSafeUrl(value), {
      message: "Attachment URL must be a safe https link.",
    }),
});

/**
 * Submit or update a homework submission.
 * Students can update until the due date has passed.
 */
export async function submitHomework(input: unknown) {
  const session = await requireStudent();
  const studentId = session.user.id;

  const rateLimit = await checkIpRateLimit({
    scope: `homework-submit:${studentId}`,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });

  if (!rateLimit.ok) {
    return { error: "Too many submissions. Please try again later." };
  }

  const validated = submitSchema.safeParse(input);
  if (!validated.success) return { error: "Invalid submission data" };

  const { homeworkId, content, fileUrl } = validated.data;
  const safeFileUrl = normalizeOptionalSafeUrl(fileUrl);

  // Verify the student is enrolled in the course this homework belongs to
  const homework = await db.homework.findUnique({
    where: { id: homeworkId },
    select: {
      id: true,
      dueDate: true,
      courseId: true,
    },
  });

  if (!homework) return { error: "Homework not found" };

  const enrollment = await db.enrollment.findFirst({
    where: {
      studentId,
      courseId: homework.courseId,
      status: { in: ["ACTIVE", "COMPLETED"] },
      OR: [
        { expiresAt: null },
        { expiresAt: { gte: new Date() } },
        { status: "COMPLETED" },
      ],
    },
  });

  if (!enrollment) return { error: "You are not enrolled in this course" };

  // Check if due date has passed (allow submission up to due date)
  const now = new Date();
  const existingSubmission = await db.homeworkSubmission.findUnique({
    where: { homeworkId_studentId: { homeworkId, studentId } },
  });

  // Past due: only allow if already submitted (updating existing)
  if (now > homework.dueDate && !existingSubmission) {
    return { error: "The due date for this homework has passed" };
  }

  await db.homeworkSubmission.upsert({
    where: { homeworkId_studentId: { homeworkId, studentId } },
    create: {
      homeworkId,
      studentId,
      content,
      fileUrl: safeFileUrl,
    },
    update: {
      content,
      fileUrl: safeFileUrl,
    },
  });

  revalidatePath(`/student/courses/${homework.courseId}`);

  return { success: true };
}
