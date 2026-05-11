"use server";

import * as z from "zod";
import { db } from "@/lib/db";
import {
  authzErrorMessage,
  requireCourseOwnership,
  requireTeacher,
} from "@/lib/auth-helpers";
import { generateUniqueSlug } from "@/lib/slug";

const schema = z.object({
  title: z.string().min(5).max(100),
  slug: z.string().optional(),
  description: z.string().min(50).max(2000),
  type: z.enum(["NAZRA", "TAJWEED", "HIFZ", "QAIDA", "ARABIC", "OTHER"]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  priceInr: z.number().min(0).max(1000000),
  priceDisplay: z.string().optional(),
  maxStudents: z.number().min(1),
  isPublished: z.boolean(),
});

export async function createCourse(input: unknown) {
  try {
    const session = await requireTeacher({ unauthenticated: "throw", unauthorized: "throw" });
    const userId = session.user.id;

    const validated = schema.safeParse(input);
    if (!validated.success) {
      return { error: "Invalid course data" };
    }

    const data = validated.data;
    
    // Generate slug
    const baseSlug = data.slug && data.slug.trim().length > 0 ? data.slug : data.title;
    const finalSlug = await generateUniqueSlug(baseSlug);

    const priceInPaise = Math.round(data.priceInr * 100);

    const course = await db.course.create({
      data: {
        title: data.title,
        slug: finalSlug,
        description: data.description,
        type: data.type,
        level: data.level,
        priceInr: priceInPaise,
        priceDisplay: data.priceDisplay || null,
        maxStudents: data.maxStudents,
        isPublished: data.isPublished,
        teacherId: userId,
      },
    });

    return { success: true, courseId: course.id };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    console.error("Create course error:", error);
    return { error: "An unexpected error occurred" };
  }
}

const updateSchema = z.object({
  title: z.string().min(5).max(100),
  slug: z.string().min(2),
  description: z.string().min(50).max(2000),
  type: z.enum(["NAZRA", "TAJWEED", "HIFZ", "QAIDA", "ARABIC", "OTHER"]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  priceInr: z.number().min(0).max(1000000),
  priceDisplay: z.string().optional(),
  maxStudents: z.number().min(1),
});

export async function updateCourse(id: string, input: unknown) {
  try {
    const course = await requireCourseOwnership(id);

    const validated = updateSchema.safeParse(input);
    if (!validated.success) {
      return { error: "Invalid course data" };
    }

    const data = validated.data;
    const priceInPaise = Math.round(data.priceInr * 100);

    // If slug changed, ensure uniqueness
    let finalSlug = data.slug;
    if (data.slug !== course.slug) {
      finalSlug = await generateUniqueSlug(data.slug);
    }

    await db.course.update({
      where: { id },
      data: {
        title: data.title,
        slug: finalSlug,
        description: data.description,
        type: data.type,
        level: data.level,
        priceInr: priceInPaise,
        priceDisplay: data.priceDisplay || null,
        maxStudents: data.maxStudents,
      },
    });

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    console.error("Update course error:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function togglePublish(id: string) {
  try {
    const course = await requireCourseOwnership(id);

    await db.course.update({
      where: { id },
      data: { isPublished: !course.isPublished },
    });

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    return { error: "An unexpected error occurred" };
  }
}

export async function deleteCourse(id: string) {
  try {
    await requireCourseOwnership(id);

    const enrollments = await db.enrollment.count({
      where: { courseId: id, status: "ACTIVE" },
    });

    if (enrollments > 0) {
      return { error: "Cannot delete a course with active enrollments" };
    }

    // Use a transaction for full cascade cleanup
    await db.$transaction(async (tx) => {
      // Get all session IDs for this course
      const sessionIds = await tx.classSession.findMany({
        where: { courseId: id },
        select: { id: true },
      });
      const ids = sessionIds.map((s) => s.id);

      // Delete in dependency order to avoid FK violations
      // 1. HomeworkSubmissions (depends on Homework)
      await tx.homeworkSubmission.deleteMany({
        where: { homework: { courseId: id } },
      });

      // 2. Homework (depends on ClassSession, Course)
      await tx.homework.deleteMany({
        where: { courseId: id },
      });

      // 3. Attendance (depends on ClassSession)
      await tx.attendance.deleteMany({
        where: { sessionId: { in: ids } },
      });

      // 4. Notes (depends on ClassSession, Course)
      await tx.note.deleteMany({
        where: {
          OR: [
            { courseId: id },
            { sessionId: { in: ids } },
          ],
        },
      });

      // 5. ClassSessions (depends on Course)
      await tx.classSession.deleteMany({
        where: { courseId: id },
      });

      // 6. Enrollments + Payments (depends on Course)
      const enrollmentIds = await tx.enrollment.findMany({
        where: { courseId: id },
        select: { id: true },
      });
      await tx.payment.deleteMany({
        where: { enrollmentId: { in: enrollmentIds.map((e) => e.id) } },
      });
      await tx.enrollment.deleteMany({
        where: { courseId: id },
      });

      // 7. Finally, the course itself
      await tx.course.delete({ where: { id } });
    });

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    return { error: "An unexpected error occurred" };
  }
}
