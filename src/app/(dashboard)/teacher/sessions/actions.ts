"use server";

import * as z from "zod";
import { db } from "@/lib/db";
import {
  authzErrorMessage,
  requireCourseOwnership,
} from "@/lib/auth-helpers";
import { nanoid } from "nanoid";

const schema = z.object({
  courseId: z.string(),
  title: z.string().min(3).max(100),
  description: z.string().optional(),
  scheduledStart: z.string().datetime(),
  durationMinutes: z.number().min(15).max(300),
  isRecurring: z.boolean(),
  recurrenceCount: z.number().min(2).max(52).optional(),
});

export async function scheduleSession(input: unknown) {
  try {
    const validated = schema.safeParse(input);
    if (!validated.success) {
      return { error: "Invalid session data" };
    }

    const { 
      courseId, 
      title, 
      description, 
      scheduledStart, 
      durationMinutes, 
      isRecurring, 
      recurrenceCount 
    } = validated.data;

    // Verify course ownership
    await requireCourseOwnership(courseId);

    const baseDate = new Date(scheduledStart);
    if (baseDate < new Date()) {
      return { error: "Session must be scheduled in the future" };
    }

    const sessionsToCreate = [];
    const count = isRecurring ? (recurrenceCount || 4) : 1;

    for (let i = 0; i < count; i++) {
      const sessionStart = new Date(baseDate);
      sessionStart.setDate(sessionStart.getDate() + (i * 7)); // Weekly recurrence

      const sessionEnd = new Date(sessionStart);
      sessionEnd.setMinutes(sessionEnd.getMinutes() + durationMinutes);

      sessionsToCreate.push({
        title: isRecurring && i > 0 ? `${title} (Week ${i + 1})` : title,
        description,
        scheduledStart: sessionStart,
        scheduledEnd: sessionEnd,
        courseId,
        status: "SCHEDULED" as const,
        jitsiRoom: `quranlearn-${courseId.slice(0, 8)}-${nanoid(8)}`,
      });
    }

    const overlappingSession = await db.classSession.findFirst({
      where: {
        courseId,
        status: { in: ["SCHEDULED", "LIVE"] },
        OR: sessionsToCreate.map((session) => ({
          scheduledStart: { lt: session.scheduledEnd },
          scheduledEnd: { gt: session.scheduledStart },
        })),
      },
      select: { title: true, scheduledStart: true },
    });

    if (overlappingSession) {
      return {
        error: `This overlaps with "${overlappingSession.title}" already scheduled for ${overlappingSession.scheduledStart.toLocaleString()}.`,
      };
    }

    await db.classSession.createMany({
      data: sessionsToCreate,
    });

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    console.error("Schedule session error:", error);
    return { error: "An unexpected error occurred" };
  }
}
