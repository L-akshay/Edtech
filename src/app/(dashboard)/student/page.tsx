import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Video,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { formatInTimezone, minutesUntil } from "@/lib/datetime";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardSection } from "@/components/ui/DashboardSection";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function canJoinClass(status: string, start: Date, end: Date): boolean {
  if (status === "LIVE") return true;
  if (status !== "SCHEDULED") return false;
  return end.getTime() >= Date.now() && minutesUntil(start) <= 15;
}

function percentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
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
          status: "ACTIVE",
          OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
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
              sessions: {
                select: {
                  id: true,
                  attendance: {
                    where: { studentId },
                    select: { id: true, status: true },
                  },
                },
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

  const [upcomingClasses, totalNotesAvailable, pendingHomework, recentNotes] =
    await Promise.all([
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
          courseId: { in: courseIds },
          visibility: { in: ["PUBLIC", "COURSE"] },
        },
      }),
      db.homework.findMany({
        where: {
          courseId: { in: courseIds },
          dueDate: { gte: now },
          submissions: { none: { studentId } },
        },
        orderBy: { dueDate: "asc" },
        take: 3,
        include: {
          course: { select: { title: true } },
        },
      }),
      db.note.findMany({
        where: {
          courseId: { in: courseIds },
          visibility: { in: ["PUBLIC", "COURSE"] },
        },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: {
          course: { select: { title: true } },
        },
      }),
    ]);

  const nextUpcomingSession = upcomingClasses[0];
  const isNextClassToday =
    nextUpcomingSession &&
    formatInTimezone(nextUpcomingSession.scheduledStart, timezone, "yyyy-MM-dd") ===
      formatInTimezone(now, timezone, "yyyy-MM-dd");

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${session.user.name || "Student"}`}
        description="Your classes, Quran study progress, homework, and shared resources in one calm place."
        action={
          nextUpcomingSession &&
          canJoinClass(
            nextUpcomingSession.status,
            nextUpcomingSession.scheduledStart,
            nextUpcomingSession.scheduledEnd
          ) ? (
            <Button asChild className="btn-dark">
              <Link href={`/classroom/${nextUpcomingSession.id}`}>
                <Video className="h-4 w-4" />
                Join Class
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Active Enrollments"
          value={activeEnrollmentsCount}
          icon={BookOpen}
        />
        <StatsCard
          title="Next Class"
          value={
            nextUpcomingSession
              ? formatInTimezone(nextUpcomingSession.scheduledStart, timezone, "MMM d")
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

      <PremiumCard className="overflow-hidden p-0">
        {nextUpcomingSession ? (
          <div className="grid gap-0 lg:grid-cols-[1fr_0.42fr]">
            <div className="p-6 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={nextUpcomingSession.status === "LIVE" ? "live" : "scheduled"}
                >
                  {nextUpcomingSession.status === "LIVE"
                    ? "LIVE"
                    : isNextClassToday
                      ? "TODAY'S CLASS"
                      : "NEXT CLASS"}
                </StatusBadge>
                <span className="text-sm text-muted-foreground">
                  {formatInTimezone(
                    nextUpcomingSession.scheduledStart,
                    timezone,
                    "EEEE, MMMM d"
                  )}
                </span>
              </div>
              <h2 className="font-serif text-3xl font-bold text-primary">
                {nextUpcomingSession.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {nextUpcomingSession.course.title} with{" "}
                {nextUpcomingSession.course.teacher.name}
              </p>
              <p className="mt-5 rounded-2xl border border-border/80 bg-background/70 p-4 text-sm text-muted-foreground">
                {formatInTimezone(
                  nextUpcomingSession.scheduledStart,
                  timezone,
                  "h:mm a zzz"
                )}{" "}
                to{" "}
                {formatInTimezone(
                  nextUpcomingSession.scheduledEnd,
                  timezone,
                  "h:mm a zzz"
                )}
              </p>
            </div>
            <div className="flex flex-col justify-center gap-3 border-t border-border/80 bg-primary p-6 text-primary-foreground lg:border-l lg:border-t-0">
              {canJoinClass(
                nextUpcomingSession.status,
                nextUpcomingSession.scheduledStart,
                nextUpcomingSession.scheduledEnd
              ) ? (
                <Button asChild className="btn-accent w-full">
                  <Link href={`/classroom/${nextUpcomingSession.id}`}>
                    <Video className="h-4 w-4" />
                    Enter Classroom
                  </Link>
                </Button>
              ) : (
                <Button disabled variant="secondary" className="w-full">
                  Scheduled
                </Button>
              )}
              <Button asChild variant="outline" className="w-full bg-white/10 text-white">
                <Link href="/student/schedule">View Schedule</Link>
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<CalendarDays className="h-6 w-6" />}
            title="No upcoming classes"
            description="Your next scheduled Quran class will appear here once your teacher adds it."
            action={
              <Button asChild variant="outline">
                <Link href="/student/schedule">Open schedule</Link>
              </Button>
            }
          />
        )}
      </PremiumCard>

      <div className="grid gap-5 lg:grid-cols-7">
        <DashboardSection
          title="My Courses"
          description="See where you are making progress."
          className="lg:col-span-3"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/student/courses">View all</Link>
            </Button>
          }
        >
          <PremiumCard className="p-0">
            {enrollments.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="h-6 w-6" />}
                title="No courses yet"
                description="Contact QuranLearn to get enrolled in your first course."
                action={
                  <Button asChild variant="outline">
                    <Link href="/contact">Contact us</Link>
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-border/70">
                {enrollments.slice(0, 4).map((enrollment) => {
                  const totalSessions = enrollment.course.sessions.length;
                  const attendedSessions = enrollment.course.sessions.filter(
                    (classSession) =>
                      classSession.attendance.some((record) =>
                        ["PRESENT", "LATE"].includes(record.status)
                      )
                  ).length;
                  const progress = percentage(attendedSessions, totalSessions);

                  return (
                    <div key={enrollment.id} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-primary">
                            {enrollment.course.title}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {enrollment.course.teacher.name}
                          </p>
                        </div>
                        <Badge variant="secondary">
                          {formatLabel(enrollment.status)}
                        </Badge>
                      </div>
                      <div className="mt-4">
                        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                          <span>Course progress</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </PremiumCard>
        </DashboardSection>

        <DashboardSection
          title="Assignments Due"
          description="Assignments waiting for your next practice session."
          className="lg:col-span-2"
        >
          <PremiumCard className="p-0">
            {pendingHomework.length === 0 ? (
              <EmptyState
                icon={<ClipboardCheck className="h-6 w-6" />}
                title="No homework due"
                description="You are caught up. New assignments will appear here."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {pendingHomework.map((homework) => (
                  <div key={homework.id} className="p-5">
                    <p className="font-semibold text-primary">{homework.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {homework.course.title}
                    </p>
                    <StatusBadge status="pending" className="mt-3">
                      Due{" "}
                      {formatInTimezone(homework.dueDate, timezone, "MMM d")}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            )}
          </PremiumCard>
        </DashboardSection>

        <DashboardSection
          title="Notes & Resources"
          description="Recent resources from your teachers."
          className="lg:col-span-2"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/student/notes">Open</Link>
            </Button>
          }
        >
          <PremiumCard className="p-0">
            {recentNotes.length === 0 ? (
              <EmptyState
                icon={<FileText className="h-6 w-6" />}
                title="No notes uploaded"
                description="Teacher notes and resources will appear after class."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {recentNotes.map((note) => (
                  <div key={note.id} className="p-5">
                    <p className="font-semibold text-primary">{note.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {note.course?.title || "General resource"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </PremiumCard>
        </DashboardSection>
      </div>
    </div>
  );
}
