"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  authzErrorMessage,
  requireAdmin,
} from "@/lib/auth-helpers";
import { createAuditLog } from "@/lib/audit";
import { getRequestIp } from "@/lib/rate-limit";

const enrollmentStatusSchema = z.enum(["ACTIVE", "COMPLETED", "CANCELLED"]);

const optionalDateSchema = z.preprocess((value) => {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  return new Date(value);
}, z.date().nullable());

const createEnrollmentSchema = z.object({
  studentId: z.string().min(1),
  courseId: z.string().min(1),
  status: enrollmentStatusSchema,
  expiresAt: optionalDateSchema,
  notes: z.string().trim().max(1000).optional(),
});

const updateEnrollmentSchema = z.object({
  status: enrollmentStatusSchema,
  expiresAt: optionalDateSchema,
  notes: z.string().trim().max(1000).optional(),
});

type EnrollmentActionResult =
  | { success: true; enrollmentId?: string }
  | { error: string };

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function createEnrollment(
  input: unknown
): Promise<EnrollmentActionResult> {
  try {
    const session = await requireAdmin({ unauthenticated: "throw", unauthorized: "throw" });

    const parsed = createEnrollmentSchema.safeParse(input);
    if (!parsed.success) {
      return { error: "Please check the enrollment details." };
    }

    const { studentId, courseId, status, expiresAt, notes } = parsed.data;

    if (status === "ACTIVE" && expiresAt && expiresAt < new Date()) {
      return { error: "Active enrollment expiry must be in the future." };
    }

    const enrollment = await db.$transaction(async (tx) => {
      const [student, course, existingEnrollment] = await Promise.all([
        tx.user.findUnique({
          where: { id: studentId },
          select: { id: true, role: true },
        }),
        tx.course.findUnique({
          where: { id: courseId },
          select: {
            id: true,
            maxStudents: true,
            teacher: {
              select: {
                id: true,
                role: true,
              },
            },
          },
        }),
        tx.enrollment.findUnique({
          where: {
            studentId_courseId: {
              studentId,
              courseId,
            },
          },
          select: { id: true, status: true },
        }),
      ]);

      if (!student || student.role !== "STUDENT") {
        throw new Error("Selected user must be a student.");
      }

      if (!course) {
        throw new Error("Selected course was not found.");
      }

      if (course.teacher.role !== "TEACHER") {
        throw new Error("Selected course must belong to a teacher.");
      }

      if (existingEnrollment) {
        throw new Error("This student already has an enrollment for this course.");
      }

      if (status === "ACTIVE") {
        const activeCount = await tx.enrollment.count({
          where: {
            courseId,
            status: "ACTIVE",
            OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
          },
        });

        if (activeCount >= course.maxStudents) {
          throw new Error("This course has reached its active student limit.");
        }
      }

      return tx.enrollment.create({
        data: {
          studentId,
          courseId,
          status,
          expiresAt,
          notes: notes || null,
          enrolledAt: status === "ACTIVE" ? new Date() : null,
        },
        select: { id: true },
      });
    });

    revalidatePath("/admin/enrollments");
    revalidatePath("/student");
    revalidatePath("/student/courses");
    revalidatePath("/student/schedule");

    const ip = await getRequestIp().catch(() => "unknown");
    createAuditLog({
      actorId: session.user.id,
      eventType: "ENROLLMENT_CREATED",
      targetType: "ENROLLMENT",
      targetId: enrollment.id,
      metadata: { studentId, courseId, status },
      ipAddress: ip,
    }).catch(() => {});

    return { success: true, enrollmentId: enrollment.id };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    if (isUniqueConstraintError(error)) {
      return { error: "This student already has an enrollment for this course." };
    }

    if (error instanceof Error) {
      return { error: error.message };
    }

    return { error: "An unexpected error occurred." };
  }
}

export async function updateEnrollment(
  id: string,
  input: unknown
): Promise<EnrollmentActionResult> {
  try {
    const session = await requireAdmin({ unauthenticated: "throw", unauthorized: "throw" });

    const parsed = updateEnrollmentSchema.safeParse(input);
    if (!parsed.success) {
      return { error: "Please check the enrollment details." };
    }

    const { status, expiresAt, notes } = parsed.data;

    if (status === "ACTIVE" && expiresAt && expiresAt < new Date()) {
      return { error: "Active enrollment expiry must be in the future." };
    }

    await db.$transaction(async (tx) => {
      const existing = await tx.enrollment.findUnique({
        where: { id },
        select: {
          id: true,
          courseId: true,
          enrolledAt: true,
          course: {
            select: {
              maxStudents: true,
            },
          },
        },
      });

      if (!existing) {
        throw new Error("Enrollment was not found.");
      }

      if (status === "ACTIVE") {
        const activeCount = await tx.enrollment.count({
          where: {
            courseId: existing.courseId,
            id: { not: id },
            status: "ACTIVE",
            OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
          },
        });

        if (activeCount >= existing.course.maxStudents) {
          throw new Error("This course has reached its active student limit.");
        }
      }

      await tx.enrollment.update({
        where: { id },
        data: {
          status,
          expiresAt,
          notes: notes || null,
          enrolledAt:
            status === "ACTIVE" && !existing.enrolledAt
              ? new Date()
              : undefined,
        },
      });
    });

    revalidatePath("/admin/enrollments");
    revalidatePath(`/admin/enrollments/${id}/edit`);
    revalidatePath("/student");
    revalidatePath("/student/courses");
    revalidatePath("/student/schedule");

    const ip = await getRequestIp().catch(() => "unknown");
    createAuditLog({
      actorId: session.user.id,
      eventType: status === "CANCELLED" ? "ENROLLMENT_CANCELLED" : "ENROLLMENT_UPDATED",
      targetType: "ENROLLMENT",
      targetId: id,
      metadata: { status },
      ipAddress: ip,
    }).catch(() => {});

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    if (error instanceof Error) {
      return { error: error.message };
    }

    return { error: "An unexpected error occurred." };
  }
}

export async function deleteEnrollment(id: string): Promise<EnrollmentActionResult> {
  try {
    const session = await requireAdmin({ unauthenticated: "throw", unauthorized: "throw" });

    const enrollment = await db.enrollment.findUnique({
      where: { id },
      select: { studentId: true, courseId: true, status: true },
    });

    await db.enrollment.delete({ where: { id } });

    revalidatePath("/admin/enrollments");
    revalidatePath("/student");
    revalidatePath("/student/courses");
    revalidatePath("/student/schedule");

    const ip = await getRequestIp().catch(() => "unknown");
    createAuditLog({
      actorId: session.user.id,
      eventType: "ENROLLMENT_CANCELLED",
      targetType: "ENROLLMENT",
      targetId: id,
      metadata: { ...enrollment, deleted: true },
      ipAddress: ip,
    }).catch(() => {});

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    if (error instanceof Error) {
      return { error: error.message };
    }

    return { error: "An unexpected error occurred." };
  }
}
