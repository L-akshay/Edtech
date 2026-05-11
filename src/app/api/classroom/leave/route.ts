import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  durationMinutesBetween,
  getFinalAttendanceStatus,
} from "@/lib/attendance";

/**
 * GET /api/classroom/leave?sessionId=xxx
 *
 * Called via navigator.sendBeacon on page unload.
 * sendBeacon only supports POST, but we use GET here because sendBeacon
 * with a URL (no body) sends a GET-like request that some browsers handle
 * as POST with empty body. We accept both methods for reliability.
 *
 * This is a best-effort endpoint — failures are silent.
 */
export async function GET(request: Request) {
  return handleLeave(request);
}

export async function POST(request: Request) {
  return handleLeave(request);
}

async function handleLeave(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return new NextResponse(null, { status: 204 });
    }

    const session = await auth();
    const userId = session?.user?.id;
    const role = session?.user?.role;

    if (!userId || role !== "STUDENT") {
      return new NextResponse(null, { status: 204 });
    }

    const record = await db.attendance.findUnique({
      where: { sessionId_studentId: { sessionId, studentId: userId } },
      include: {
        session: {
          select: { startedAt: true, scheduledStart: true },
        },
      },
    });

    if (record && !record.leftAt) {
      const now = new Date();
      const durationMinutes = durationMinutesBetween(record.joinedAt, now);
      const referenceStart =
        record.session.startedAt ?? record.session.scheduledStart;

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
    }
  } catch {
    // Best-effort — never throw
  }

  return new NextResponse(null, { status: 204 });
}
