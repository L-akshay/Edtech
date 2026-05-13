import Link from "next/link";
import { CalendarDays, Clock, Radio, Video } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { formatInTimezone, minutesUntil, timeUntil } from "@/lib/datetime";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";

const groupLabels = ["Today", "Tomorrow", "This week", "Later", "Past"] as const;

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function dateKeyToTime(key: string): number {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function getDateGroup(
  date: Date,
  end: Date,
  timezone: string
): (typeof groupLabels)[number] {
  const now = new Date();

  if (end.getTime() < now.getTime()) {
    return "Past";
  }

  const todayKey = formatInTimezone(now, timezone, "yyyy-MM-dd");
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = formatInTimezone(tomorrow, timezone, "yyyy-MM-dd");
  const sessionKey = formatInTimezone(date, timezone, "yyyy-MM-dd");

  if (sessionKey === todayKey) return "Today";
  if (sessionKey === tomorrowKey) return "Tomorrow";

  const diffDays =
    (dateKeyToTime(sessionKey) - dateKeyToTime(todayKey)) /
    (24 * 60 * 60 * 1000);

  return diffDays > 1 && diffDays <= 7 ? "This week" : "Later";
}

/**
 * A student can join if:
 * - Session is LIVE, OR
 * - Session is SCHEDULED and close enough to show the teacher waiting room
 */
function canJoinClass(status: string, start: Date, end: Date): boolean {
  if (status === "LIVE") return true;
  if (status !== "SCHEDULED") return false;
  return end.getTime() >= Date.now() && minutesUntil(start) <= 15;
}

function SessionStatusBadge({ status }: { status: string }) {
  if (status === "LIVE") {
    return (
      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 gap-1">
        <Radio className="w-3 h-3 animate-pulse" />
        LIVE
      </Badge>
    );
  }
  if (status === "COMPLETED") return <Badge variant="secondary">Completed</Badge>;
  if (status === "CANCELLED")
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Cancelled
      </Badge>
    );
  return <Badge variant="secondary">{formatLabel(status)}</Badge>;
}

export default async function StudentSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await requireStudent();
  const studentId = session.user.id;
  const now = new Date();
  const params = await searchParams;
  const rawCourseId =
    typeof params.courseId === "string" ? params.courseId : "all";

  const [student, enrollments] = await Promise.all([
    db.user.findUnique({
      where: { id: studentId },
      select: { timezone: true },
    }),
    db.enrollment.findMany({
      where: {
        studentId,
        status: "ACTIVE",
        OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
      },
      orderBy: { createdAt: "desc" },
      include: {
        course: { select: { id: true, title: true } },
      },
    }),
  ]);

  const timezone = student?.timezone || "Asia/Kolkata";
  const enrolledCourseIds = enrollments.map((e) => e.courseId);
  const selectedCourseId = enrolledCourseIds.includes(rawCourseId)
    ? rawCourseId
    : "all";

  const sessions = await db.classSession.findMany({
    where: {
      courseId:
        selectedCourseId === "all"
          ? { in: enrolledCourseIds }
          : selectedCourseId,
    },
    orderBy: { scheduledStart: "asc" },
    include: {
      course: {
        select: {
          title: true,
          teacher: { select: { name: true } },
        },
      },
      attendance: {
        where: { studentId },
        select: { id: true, status: true },
      },
    },
  });

  const groupedSessions = groupLabels.map((label) => ({
    label,
    sessions: sessions.filter(
      (s) =>
        getDateGroup(s.scheduledStart, s.scheduledEnd, timezone) === label
    ),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedule"
        description={`Class times are shown in ${timezone}.`}
      />

      <div className="premium-surface rounded-2xl p-4">
        <form className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="courseId"
            className="text-sm font-medium text-muted-foreground"
          >
            Course
          </label>
          <select
            id="courseId"
            name="courseId"
            defaultValue={selectedCourseId}
            className="h-9 rounded-md border bg-background px-3 text-sm shadow-xs"
          >
            <option value="all">All courses</option>
            {enrollments.map((e) => (
              <option key={e.courseId} value={e.courseId}>
                {e.course.title}
              </option>
            ))}
          </select>
          <Button type="submit" size="sm" variant="outline">
            Filter
          </Button>
        </form>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Class Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-6 w-6" />}
              title="No sessions scheduled"
              description="Class sessions for your current enrollments will appear here."
            />
          ) : (
            <div className="space-y-8">
              {groupedSessions
                .filter((group) => group.sessions.length > 0)
                .map((group) => (
                  <section key={group.label} className="space-y-3">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      {group.label}
                    </h2>
                    <div className="space-y-3">
                      {group.sessions.map((classSession) => {
                        const isPast =
                          classSession.scheduledEnd.getTime() < Date.now() &&
                          classSession.status !== "LIVE";
                        const wasAttended =
                          classSession.attendance.some((record) =>
                            ["PRESENT", "LATE"].includes(record.status)
                          );
                        const canJoin = canJoinClass(
                          classSession.status,
                          classSession.scheduledStart,
                          classSession.scheduledEnd
                        );
                        const isCancelled =
                          classSession.status === "CANCELLED";
                        const isCompleted =
                          classSession.status === "COMPLETED";

                        return (
                          <div
                            key={classSession.id}
                            className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm shadow-primary/5 transition-all duration-200 hover:border-accent/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-medium">
                                  {classSession.title}
                                </p>
                                <SessionStatusBadge
                                  status={classSession.status}
                                />
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {classSession.course.title} with{" "}
                                {classSession.course.teacher.name}
                              </p>
                              <p className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                <span className="inline-flex items-center gap-1">
                                  <CalendarDays className="h-4 w-4" />
                                  {formatInTimezone(
                                    classSession.scheduledStart,
                                    timezone,
                                    "EEE, MMM d, yyyy"
                                  )}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  {formatInTimezone(
                                    classSession.scheduledStart,
                                    timezone,
                                    "h:mm a zzz"
                                  )}
                                </span>
                              </p>
                            </div>

                            <div className="flex flex-col items-start gap-2 sm:items-end">
                              {isCancelled && (
                                <Button
                                  disabled
                                  size="sm"
                                  variant="outline"
                                  className="text-muted-foreground"
                                >
                                  Cancelled
                                </Button>
                              )}

                              {isCompleted && wasAttended && (
                                <Button asChild size="sm" variant="outline">
                                  <Link
                                    href={`/student/notes?courseId=${classSession.courseId}`}
                                  >
                                    View notes
                                  </Link>
                                </Button>
                              )}

                              {isCompleted && !wasAttended && (
                                <Button
                                  disabled
                                  size="sm"
                                  variant="outline"
                                  className="text-muted-foreground"
                                >
                                  Missed
                                </Button>
                              )}

                              {!isCancelled && !isCompleted && canJoin && (
                                <Button asChild size="sm" className="btn-dark">
                                  <Link
                                    href={`/classroom/${classSession.id}`}
                                  >
                                    <Video className="mr-2 h-4 w-4" />
                                    {classSession.status === "LIVE"
                                      ? "Join Now"
                                      : "Waiting Room"}
                                  </Link>
                                </Button>
                              )}

                              {!isCancelled &&
                                !isCompleted &&
                                !isPast &&
                                !canJoin && (
                                  <>
                                    <Button
                                      disabled
                                      size="sm"
                                      variant="outline"
                                    >
                                      Scheduled
                                    </Button>
                                    <p className="text-xs text-muted-foreground">
                                      {timeUntil(classSession.scheduledStart)}
                                    </p>
                                  </>
                                )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
