import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { sendNotification, wasNotificationSent, formatEmailDate } from "@/lib/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Cron job: Send homework reminder emails 24 hours before due date.
 * Protected by CRON_SECRET.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const env = getEnv();
  const expected = env.CRON_SECRET;

  if (!expected || authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  // Find homework due in ~24 hours
  const homeworkDueSoon = await db.homework.findMany({
    where: {
      dueDate: {
        gte: new Date(now.getTime() - 30 * 60 * 1000), // 30 min buffer
        lte: new Date(in24Hours.getTime() + 30 * 60 * 1000),
      },
    },
    include: {
      session: { select: { title: true } },
      course: {
        include: {
          enrollments: {
            where: {
              status: "ACTIVE",
              OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
            },
            include: { student: { select: { id: true, name: true, email: true } } },
          },
        },
      },
    },
  });

  let sent = 0;
  let failed = 0;

  for (const homework of homeworkDueSoon) {
    for (const enrollment of homework.course.enrollments) {
      const student = enrollment.student;

      // Dedup
      const alreadySent = await wasNotificationSent(student.id, "HOMEWORK_REMINDER", 23 * 60);
      if (alreadySent) continue;

      const dueDate = formatEmailDate(homework.dueDate);
      const submitUrl = `${env.NEXT_PUBLIC_APP_URL}/student/courses/${homework.courseId}?tab=homework`;
      const sessionLabel = homework.session?.title ?? "Course-level assignment";

      const ok = await sendNotification({
        userId: student.id,
        type: "HOMEWORK_REMINDER",
        recipient: student.email,
        subject: `📝 Homework Due Soon: ${homework.title}`,
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>📝 Homework Reminder</h2>
            <p>Hi ${student.name},</p>
            <p>Your homework <strong>${homework.title}</strong> is due in about 24 hours.</p>
            <table style="margin: 16px 0;">
              <tr><td style="padding: 4px 8px; font-weight: bold;">Course:</td><td>${homework.course.title}</td></tr>
              <tr><td style="padding: 4px 8px; font-weight: bold;">Scope:</td><td>${sessionLabel}</td></tr>
              <tr><td style="padding: 4px 8px; font-weight: bold;">Due:</td><td>${dueDate}</td></tr>
            </table>
            <a href="${submitUrl}" style="display: inline-block; background: #1a5c3a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Submit Homework
            </a>
            <p style="margin-top: 16px; color: #666; font-size: 12px;">QuranLearn</p>
          </div>
        `,
        text: `Hi ${student.name},\n\nYour homework "${homework.title}" is due in about 24 hours.\n\nCourse: ${homework.course.title}\nScope: ${sessionLabel}\nDue: ${dueDate}\n\nSubmit here: ${submitUrl}`,
      });

      if (ok) sent++;
      else failed++;
    }
  }

  return NextResponse.json({
    ok: true,
    homeworkProcessed: homeworkDueSoon.length,
    remindersSent: sent,
    remindersFailed: failed,
  });
}
