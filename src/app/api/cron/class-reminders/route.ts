import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { sendNotification, wasNotificationSent, formatEmailDate } from "@/lib/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Cron job: Send class reminder emails 1 hour before class starts.
 * Protected by CRON_SECRET.
 */
export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  const env = getEnv();
  const expected = env.CRON_SECRET;

  if (!expected || authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);

  // Find sessions starting in ~1 hour that haven't been reminded yet
  const upcomingSessions = await db.classSession.findMany({
    where: {
      scheduledStart: {
        gte: new Date(now.getTime() - 5 * 60 * 1000), // 5 min buffer
        lte: new Date(inOneHour.getTime() + 5 * 60 * 1000),
      },
      status: { in: ["SCHEDULED", "LIVE"] },
    },
    include: {
      course: {
        include: {
          enrollments: {
            where: {
              status: "ACTIVE",
              OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
            },
            include: { student: { select: { id: true, name: true, email: true } } },
          },
          teacher: { select: { name: true } },
        },
      },
    },
  });

  let sent = 0;
  let failed = 0;

  for (const session of upcomingSessions) {
    for (const enrollment of session.course.enrollments) {
      const student = enrollment.student;

      // Dedup: skip if already sent a reminder for this session+student
      const alreadySent = await wasNotificationSent(student.id, "CLASS_REMINDER", 55);
      if (alreadySent) continue;

      const startTime = formatEmailDate(session.scheduledStart);
      const classroomUrl = `${env.NEXT_PUBLIC_APP_URL}/classroom/${session.id}`;

      const ok = await sendNotification({
        userId: student.id,
        type: "CLASS_REMINDER",
        recipient: student.email,
        subject: `📚 Class Reminder: ${session.title} in 1 hour`,
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>📚 Class Reminder</h2>
            <p>Hi ${student.name},</p>
            <p>Your class <strong>${session.title}</strong> starts in about 1 hour.</p>
            <table style="margin: 16px 0;">
              <tr><td style="padding: 4px 8px; font-weight: bold;">Course:</td><td>${session.course.title}</td></tr>
              <tr><td style="padding: 4px 8px; font-weight: bold;">Teacher:</td><td>${session.course.teacher.name}</td></tr>
              <tr><td style="padding: 4px 8px; font-weight: bold;">Time:</td><td>${startTime}</td></tr>
            </table>
            <a href="${classroomUrl}" style="display: inline-block; background: #1a5c3a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Join Classroom
            </a>
            <p style="margin-top: 16px; color: #666; font-size: 12px;">QuranLearn</p>
          </div>
        `,
        text: `Hi ${student.name},\n\nYour class "${session.title}" starts in about 1 hour.\n\nCourse: ${session.course.title}\nTeacher: ${session.course.teacher.name}\nTime: ${startTime}\n\nJoin here: ${classroomUrl}`,
      });

      if (ok) sent++;
      else failed++;
    }
  }

  return NextResponse.json({
    ok: true,
    sessionsProcessed: upcomingSessions.length,
    remindersSent: sent,
    remindersFailed: failed,
  });
}
