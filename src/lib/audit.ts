import "server-only";
import { db } from "@/lib/db";

export type AuditEventType =
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_DELETED"
  | "SESSION_STARTED"
  | "SESSION_ENDED"
  | "SESSION_CANCELLED"
  | "ENROLLMENT_CREATED"
  | "ENROLLMENT_UPDATED"
  | "ENROLLMENT_CANCELLED"
  | "NOTE_CREATED"
  | "NOTE_UPDATED"
  | "SMART_NOTE_GENERATED"
  | "SMART_NOTE_UPDATED"
  | "SMART_NOTE_PUBLISHED"
  | "SMART_NOTE_UNPUBLISHED"
  | "HOMEWORK_CREATED"
  | "HOMEWORK_GRADED"
  | "LOGIN_FAILED"
  | "LOGIN_SUCCESS"
  | "PASSWORD_RESET_REQUESTED"
  | "PASSWORD_RESET_COMPLETED"
  | "ROLE_CHANGED"
  | "ATTENDANCE_MARKED";

export type AuditTargetType =
  | "USER"
  | "COURSE"
  | "SESSION"
  | "ENROLLMENT"
  | "NOTE"
  | "SMART_NOTE"
  | "HOMEWORK"
  | "HOMEWORK_SUBMISSION"
  | "ATTENDANCE"
  | "SYSTEM";

/**
 * Create an audit log entry.
 * Fire-and-forget: failures are logged to console but never throw.
 */
export async function createAuditLog({
  actorId,
  eventType,
  targetType,
  targetId,
  metadata,
  ipAddress,
}: {
  actorId?: string | null;
  eventType: AuditEventType;
  targetType: AuditTargetType;
  targetId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        actorId: actorId ?? null,
        eventType,
        targetType,
        targetId: targetId ?? null,
      metadata: (metadata ?? undefined) as any,
        ipAddress: ipAddress ?? null,
      },
    });
  } catch (error) {
    // Audit logging must never break the calling operation
    console.error("Audit log write failed:", error);
  }
}
