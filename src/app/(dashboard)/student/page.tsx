import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileText,
  Video,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { formatInTimezone, minutesUntil } from "@/lib/datetime";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function canJoinClass(status: string, start: Date, end: Date): boolean {
  if (status === "LIVE") return true;
  if (status !== "SCHEDULED") return false;
  return end.getTime() >= Date.now() && minutesUntil(start) <= 15;
}

export default async function StudentDashboardPage() {
  const session = await requireStudent();
  const studentId = session.user.id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [student, enrollments, activeEnrollmentsCount, attendedThisMonth] =
    await Promise.all([
      db.user.findUnique({
        where: { id: studentId },
        select: { timezone: true },
      }),
      db.enrollment.findMany({
        where: {
          studentId,
          status: { in: ["ACTIVE", "COMPLETED"] },
          OR: [
            { status: "COMPLETED" },
            { expiresAt: null },
            { expiresAt: { gte: now } },
          ],
        },
        orderBy: { createdAt: "desc" },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              teacher: {
                select: { name: true },
              },
            },
          },
        },
      }),
      db.enrollment.count({
        where: {
          studentId,
          status: "ACTIVE",
          OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
        },
      }),
      db.attendance.count({
        where: {
          studentId,
          joinedAt: { gte: startOfMonth },
          status: { in: ["PRESENT", "LATE"] },
        },
      }),
    ]);

  const timezone = student?.timezone || "Asia/Kolkata";
  const courseIds = enrollments.map((enrollment) => enrollment.courseId);

  const [upcomingClasses, totalNotesAvailable] = await Promise.all([
    db.classSession.findMany({
      where: {
        courseId: { in: courseIds },
        scheduledStart: { gte: now },
        status: { in: ["SCHEDULED", "LIVE"] },
      },
      orderBy: { scheduledStart: "asc" },
      take: 5,
      include: {
        course: {
          select: {
            title: true,
            teacher: { select: { name: true } },
          },
        },
      },
    }),
    db.note.count({
      where: {
        OR: [
          { visibility: "PUBLIC" },
          { visibility: "COURSE", courseId: { in: courseIds } },
          { visibility: "PRIVATE", authorId: studentId },
        ],
      },
    }),
  ]);

  const nextUpcomingSession = upcomingClasses[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome, {session.user.name || "Student"}
        </h1>
        <p className="text-muted-foreground">
          Your courses, class schedule, and shared notes in one place.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Active Enrollments"
          value={activeEnrollmentsCount}
          icon={BookOpen}
        />
        <StatsCard
          title="Next Class"
          value={
            nextUpcomingSession
              ? formatInTimezone(
                  nextUpcomingSession.scheduledStart,
                  timezone,
                  "MMM d"
                )
              : "None"
          }
          description={
            nextUpcomingSession
              ? formatInTimezone(
                  nextUpcomingSession.scheduledStart,
                  timezone,
                  "h:mm a zzz"
                )
              : "No upcoming class"
          }
          icon={CalendarDays}
        />
        <StatsCard
          title="Attended"
          value={attendedThisMonth}
          description="This month"
          icon={CheckCircle2}
        />
        <StatsCard
          title="Notes Available"
          value={totalNotesAvailable}
          icon={FileText}
        />
      </div>

      {nextUpcomingSession ? (
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Next upcoming class</CardTitle>
              <p className="text-sm text-muted-foreground">
                {nextUpcomingSession.course.title} with{" "}
                {nextUpcomingSession.course.teacher.name}
              </p>
            </div>
            {canJoinClass(
              nextUpcomingSession.status,
              nextUpcomingSession.scheduledStart,
              nextUpcomingSession.scheduledEnd
            ) ? (
              <Button asChild className="btn-dark">
                <Link href={`/classroom/${nextUpcomingSession.id}`}>
                  <Video className="mr-2 h-4 w-4" /> Enter Classroom
                </Link>
              </Button>
            ) : (
              <Button disabled variant="outline">
                Scheduled
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
              {formatInTimezone(
                nextUpcomingSession.scheduledStart,
                timezone,
                "EEEE, MMMM d, yyyy 'at' h:mm a zzz"
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>My courses</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/student/courses">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {enrollments.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                You're not enrolled in any courses yet. Contact us to get
                started.
              </p>
            ) : (
              <div className="space-y-4">
                {enrollments.map((enrollment) => (
                  <div
                    key={enrollment.id}
                    className="flex flex-col gap-3 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium">{enrollment.course.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {enrollment.course.teacher.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        {formatLabel(enrollment.status)}
                      </Badge>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/student/courses/${enrollment.course.id}`}>
                          Open
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming classes</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/student/schedule">View schedule</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {upcomingClasses.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No upcoming classes scheduled.
              </p>
            ) : (
              <div className="space-y-4">
                {upcomingClasses.map((classSession) => (
                  <div
                    key={classSession.id}
                    className="flex flex-col gap-3 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium">{classSession.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {classSession.course.title} -{" "}
                        {formatInTimezone(
                          classSession.scheduledStart,
                          timezone,
                          "MMM d, h:mm a zzz"
                        )}
                      </p>
                    </div>
                    {canJoinClass(
                      classSession.status,
                      classSession.scheduledStart,
                      classSession.scheduledEnd
                    ) ? (
                      <Button asChild size="sm" className="btn-dark">
                        <Link href={`/classroom/${classSession.id}`}>
                          <Video className="mr-2 h-4 w-4" /> Enter Classroom
                        </Link>
                      </Button>
                    ) : (
                      <Button disabled size="sm" variant="outline">
                        Scheduled
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
