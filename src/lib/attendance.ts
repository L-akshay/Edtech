import type { AttendanceStatus } from "@/generated/prisma/client";

export const LATE_THRESHOLD_MINUTES = 10;
export const MINIMUM_PRESENT_DURATION_MINUTES = 2;

export function durationMinutesBetween(start: Date, end: Date): number {
  return Math.max(0, Math.floor((end.getTime() - start.getTime()) / 60000));
}

export function getFinalAttendanceStatus({
  joinedAt,
  referenceStart,
  durationMinutes,
}: {
  joinedAt: Date;
  referenceStart: Date;
  durationMinutes: number;
}): AttendanceStatus {
  if (durationMinutes < MINIMUM_PRESENT_DURATION_MINUTES) {
    return "ABSENT";
  }

  const minutesAfterStart = durationMinutesBetween(referenceStart, joinedAt);

  return minutesAfterStart > LATE_THRESHOLD_MINUTES ? "LATE" : "PRESENT";
}

export function getTentativeAttendanceStatus(): AttendanceStatus {
  return "ABSENT";
}
