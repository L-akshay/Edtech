import "server-only";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export type NotificationType =
  | "CLASS_REMINDER"
  | "ENROLLMENT_CONFIRM"
  | "HOMEWORK_REMINDER";

interface SendNotificationParams {
  userId: string;
  type: NotificationType;
  recipient: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Send a notification via email and log the result.
 * Fire-and-forget safe: never throws.
 */
export async function sendNotification({
  userId,
  type,
  recipient,
  subject,
  html,
  text,
}: SendNotificationParams): Promise<boolean> {
  try {
    const sent = await sendEmail({ to: recipient, subject, html, text });

    await db.notificationLog.create({
      data: {
        userId,
        type,
        channel: "EMAIL",
        recipient,
        status: sent ? "SENT" : "FAILED",
        error: sent ? null : "Email send returned false",
      },
    });

    return sent;
  } catch (error) {
    // Log failure but don't throw
    await db.notificationLog.create({
      data: {
        userId,
        type,
        channel: "EMAIL",
        recipient,
        status: "FAILED",
        error: error instanceof Error ? error.message : "Unknown error",
      },
    });

    console.error(`Failed to send ${type} notification to ${recipient}:`, error);
    return false;
  }
}

/**
 * Check if a notification was already sent recently (dedup).
 */
export async function wasNotificationSent(
  userId: string,
  type: NotificationType,
  sinceMinutes: number = 55
): Promise<boolean> {
  const since = new Date(Date.now() - sinceMinutes * 60 * 1000);

  const existing = await db.notificationLog.findFirst({
    where: {
      userId,
      type,
      status: "SENT",
      sentAt: { gte: since },
    },
  });

  return existing !== null;
}

/**
 * Format a date for email display.
 */
export function formatEmailDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}