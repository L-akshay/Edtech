"use server";

import { db } from "@/lib/db";
import { requireFreshUser } from "@/lib/auth-helpers";
import { createAuditLog } from "@/lib/audit";
import { getRequestIp } from "@/lib/rate-limit";
import {
  durationMinutesBetween,
  getFinalAttendanceStatus,
  getTentativeAttendanceStatus,
} from "@/lib/attendance";

const START_WINDOW_MINUTES = 15;

// ─── Constants ───────────────────────────────────────────────────────────────

// ─── Session Lifecycle ───────────────────────────────────────────────────────

/**
 * Teacher starts a class: SCHEDULED → LIVE
 */
export async function startSession(sessionId: string) {
  const session = await requireFreshUser();
  const userId = session.user.id;
  const role = session.user.role;

  const classSession = await db.classSession.findUnique({
    where: { id: sessionId },
    include: { course: { select: { teacherId: true } } },
  });

  if (!classSession) return { error: "Session not found" };

  const isTeacher = classSession.course.teacherId === userId;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  if (!isTeacher && !isAdmin) {
    return { error: "Only the teacher can start this class" };
  }

  if (classSession.status === "LIVE") {
    return { success: true }; // idempotent
  }

  if (classSession.status !== "SCHEDULED") {
    return { error: `Cannot start a session with status: ${classSession.status}` };
  }

  const earliestStart = new Date(
    classSession.scheduledStart.getTime() - START_WINDOW_MINUTES * 60 * 1000
  );
  const now = new Date();
  if (now < earliestStart) {
    return {
      error: `Classes can be started ${START_WINDOW_MINUTES} minutes before the scheduled time.`,
    };
  }
  if (now > classSession.scheduledEnd) {
    return { error: "This session window has passed. Please schedule a new session." };
  }

  const ip = await getRequestIp().catch(() => "unknown");

  await db.classSession.update({
    where: { id: sessionId },
    data: { status: "LIVE", startedAt: new Date() },
  });

  createAuditLog({
    actorId: userId,
    eventType: "SESSION_STARTED",
    targetType: "SESSION",
    targetId: sessionId,
    metadata: { courseId: classSession.courseId, courseTeacherId: classSession.course.teacherId },
    ipAddress: ip,
  }).catch(() => {});

  return { success: true };
}

/**
 * Teacher ends a class: LIVE → COMPLETED
 * Uses a Prisma transaction for data integrity.
 */
export async function endSession(sessionId: string) {
  const session = await requireFreshUser();
  const userId = session.user.id;
  const role = session.user.role;

  const classSession = await db.classSession.findUnique({
    where: { id: sessionId },
    include: { course: { select: { teacherId: true } } },
  });

  if (!classSession) return { error: "Session not found" };

  const isTeacher = classSession.course.teacherId === userId;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  if (!isTeacher && !isAdmin) {
    return { error: "Only the teacher can end this class" };
  }

  if (classSession.status === "COMPLETED") {
    return { success: true }; // idempotent
  }

  if (classSession.status !== "LIVE") {
    return { error: `Cannot end a session with status: ${classSession.status}` };
  }

  const now = new Date();

  // Use a transaction for atomicity
  await db.$transaction(async (tx) => {
    const openRecords = await tx.attendance.findMany({
      where: { sessionId, leftAt: null },
      include: {
        session: {
          select: { startedAt: true, scheduledStart: true },
        },
      },
    });

    for (const record of openRecords) {
      const durationMinutes = durationMinutesBetween(record.joinedAt, now);
      const referenceStart =
        record.session.startedAt ?? record.session.scheduledStart;

      await tx.attendance.update({
        where: { id: record.id },
        data: {
          leftAt: now,
          durationMinutes,
          status: getFinalAttendanceStatus({
            joinedAt: record.joinedAt,
            referenceStart,
            durationMinutes,
          }),
        },
      });
    }

    // Update session status
    await tx.classSession.update({
      where: { id: sessionId },
      data: { status: "COMPLETED", endedAt: now },
    });
  });

  const ip = await getRequestIp().catch(() => "unknown");

  createAuditLog({
    actorId: userId,
    eventType: "SESSION_ENDED",
    targetType: "SESSION",
    targetId: sessionId,
    metadata: { courseId: classSession.courseId },
    ipAddress: ip,
  }).catch(() => {});

  return { success: true };
}

/**
 * Teacher/Admin cancels a session: SCHEDULED → CANCELLED
 */
export async function cancelSession(sessionId: string) {
  const session = await requireFreshUser();
  const userId = session.user.id;
  const role = session.user.role;

  const classSession = await db.classSession.findUnique({
    where: { id: sessionId },
    include: { course: { select: { teacherId: true } } },
  });

  if (!classSession) return { error: "Session not found" };

  const isTeacher = classSession.course.teacherId === userId;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  if (!isTeacher && !isAdmin) {
    return { error: "Only the teacher can cancel this session" };
  }

  if (classSession.status === "LIVE" || classSession.status === "COMPLETED") {
    return { error: "Cannot cancel a session that is already live or completed" };
  }

  const ip = await getRequestIp().catch(() => "unknown");

  await db.classSession.update({
    where: { id: sessionId },
    data: { status: "CANCELLED" },
  });

  createAuditLog({
    actorId: userId,
    eventType: "SESSION_CANCELLED",
    targetType: "SESSION",
    targetId: sessionId,
    metadata: { courseId: classSession.courseId },
    ipAddress: ip,
  }).catch(() => {});

  return { success: true };
}

// ─── Attendance ───────────────────────────────────────────────────────────────

/**
 * Record that a student (or teacher) joined the classroom.
 * Creates or updates the attendance row (upsert so re-joins are safe).
 */
export async function recordJoin(sessionId: string) {
  const session = await requireFreshUser();
  const userId = session.user.id;
  const role = session.user.role;

  // Only track attendance for students
  if (role !== "STUDENT") return { success: true };

  const classSession = await db.classSession.findUnique({
    where: { id: sessionId },
    select: {
      status: true,
      course: {
        select: {
          enrollments: {
            where: {
              studentId: userId,
              status: "ACTIVE",
              OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
            },
            select: { id: true },
          },
        },
      },
    },
  });

  if (!classSession) return { error: "Session not found" };
  if (classSession.status !== "LIVE") {
    return { error: "Attendance is only recorded after the teacher starts class." };
  }
  if (classSession.course.enrollments.length === 0) {
    return { error: "You are not enrolled in this live class." };
  }

  const now = new Date();

  await db.attendance.upsert({
    where: { sessionId_studentId: { sessionId, studentId: userId } },
    create: {
      sessionId,
      studentId: userId,
      joinedAt: now,
      status: getTentativeAttendanceStatus(),
    },
    update: {
      // Re-joining: update joinedAt and reset leftAt so duration is recalculated on leave
      joinedAt: now,
      leftAt: null,
      durationMinutes: null,
      status: getTentativeAttendanceStatus(),
    },
  });

  return { success: true };
}

/**
 * Record that a student left the classroom.
 * Computes durationMinutes from joinedAt → now.
 */
export async function recordLeave(sessionId: string) {
  const session = await requireFreshUser();
  const userId = session.user.id;
  const role = session.user.role;

  if (role !== "STUDENT") return { success: true };

  const record = await db.attendance.findUnique({
    where: { sessionId_studentId: { sessionId, studentId: userId } },
    include: {
      session: {
        select: { startedAt: true, scheduledStart: true },
      },
    },
  });

  if (!record || record.leftAt) return { success: true }; // already recorded

  const now = new Date();
  const durationMinutes = durationMinutesBetween(record.joinedAt, now);
  const referenceStart = record.session.startedAt ?? record.session.scheduledStart;

  await db.attendance.update({
    where: { id: record.id },
    data: {
      leftAt: now,
      durationMinutes,
      status: getFinalAttendanceStatus({
        joinedAt: record.joinedAt,
        referenceStart,
        durationMinutes,
      }),
    },
  });

  return { success: true };
}
