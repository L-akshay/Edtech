import Link from "next/link";
import { format } from "date-fns";
import { CalendarIcon, Clock, Radio, Users, Video } from "lucide-react";
import { db } from "@/lib/db";
import { requireTeacher } from "@/lib/auth-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { isWithinMinutes } from "@/lib/datetime";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { SessionLifecycleButtons } from "@/components/teacher/sessions/SessionLifecycleButtons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardSection } from "@/components/ui/DashboardSection";
import { StatusBadge } from "@/components/ui/StatusBadge";

type TeacherSession = Prisma.ClassSessionGetPayload<{
  include: {
    course: { select: { id: true; title: true } };
    _count: { select: { attendance: true } };
  };
}>;

function sessionBadgeStatus(
  status: string
): "live" | "completed" | "scheduled" | "cancelled" | "default" {
  if (status === "LIVE") return "live";
  if (status === "COMPLETED") return "completed";
  if (status === "SCHEDULED") return "scheduled";
  if (status === "CANCELLED") return "cancelled";
  return "default";
}

function SessionCard({ s }: { s: TeacherSession }) {
  const startDate = new Date(s.scheduledStart);
  const endDate = new Date(s.scheduledEnd);
  const durationMinutes = Math.round(
    (endDate.getTime() - startDate.getTime()) / 60000
  );
  const isActive = s.status === "SCHEDULED" || s.status === "LIVE";

  return (
    <div className="premium-surface flex flex-col justify-between gap-4 rounded-2xl p-5 transition-all duration-200 hover:border-accent/40 hover:shadow-lg hover:shadow-primary/10 sm:flex-row sm:items-center">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-bold text-primary">{s.title}</span>
          <Badge variant="secondary" className="font-semibold">
            {s.course.title}
          </Badge>
          <StatusBadge status={sessionBadgeStatus(s.status)}>
            {s.status}
          </StatusBadge>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <CalendarIcon className="h-4 w-4 text-accent" />
            {format(startDate, "EEEE, MMMM d, yyyy")}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-accent" />
            {format(startDate, "h:mm a")} ({durationMinutes} min)
          </span>
          {s.status === "COMPLETED" && (
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4 text-accent" />
              {s._count.attendance} attended
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {s.status === "COMPLETED" && (
          <Button asChild size="sm" variant="outline">
            <Link href={`/teacher/sessions/${s.id}/attendance`}>
              <Users className="h-4 w-4" />
              Attendance
            </Link>
          </Button>
        )}

        {isActive && (
          <>
            {s.status === "LIVE" ? (
              <Button asChild size="sm" className="btn-dark">
                <Link href={`/classroom/${s.id}`}>
                  <Video className="h-4 w-4" />
                  Join Class
                </Link>
              </Button>
            ) : (
              <Button asChild size="sm" variant={isWithinMinutes(startDate, 15) ? "default" : "outline"} className={isWithinMinutes(startDate, 15) ? "btn-dark" : ""}>
                <Link href={`/classroom/${s.id}`}>
                  <Video className="h-4 w-4" />
                  {isWithinMinutes(startDate, 15) ? "Start Class" : "Manage Session"}
                </Link>
              </Button>
            )}
            <SessionLifecycleButtons sessionId={s.id} status={s.status} />
          </>
        )}

        {s.status === "CANCELLED" && (
          <Button disabled variant="outline" size="sm">
            Cancelled
          </Button>
        )}
      </div>
    </div>
  );
}

export default async function TeacherSessionsPage() {
  const session = await requireTeacher();
  const userId = session.user.id;

  const sessions = await db.classSession.findMany({
    where: { course: { teacherId: userId } },
    orderBy: { scheduledStart: "asc" },
    include: {
      course: { select: { id: true, title: true } },
      _count: { select: { attendance: true } },
    },
  });

  const now = new Date();
  const liveSessions = sessions.filter((s) => s.status === "LIVE");
  const upcomingSessions = sessions.filter(
    (s) =>
      s.status === "SCHEDULED" &&
      new Date(s.scheduledEnd).getTime() >= now.getTime()
  );
  const pastSessions = sessions
    .filter(
      (s) =>
        s.status === "COMPLETED" ||
        s.status === "CANCELLED" ||
        (s.status === "SCHEDULED" &&
          new Date(s.scheduledEnd).getTime() < now.getTime())
    )
    .reverse();

  return (
    <div className="space-y-8">
      <PageHeader
        title="All Sessions"
        description="Start, join, review, or close live Quran classes from one place."
      />

      {liveSessions.length > 0 && (
        <DashboardSection
          title="Live Now"
          description="Students can join these sessions now."
        >
          <div className="space-y-4">
            {liveSessions.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </div>
        </DashboardSection>
      )}

      <DashboardSection
        title="Upcoming Sessions"
        description="Scheduled live classes waiting to begin."
      >
        {upcomingSessions.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="h-6 w-6" />}
            title="No upcoming sessions"
            description="Go to a course detail page to schedule your next live class."
          />
        ) : (
          <div className="space-y-4">
            {upcomingSessions.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </div>
        )}
      </DashboardSection>

      <DashboardSection
        title="Past Sessions"
        description="Completed, cancelled, and expired sessions."
      >
        {pastSessions.length === 0 ? (
          <EmptyState
            icon={<Radio className="h-6 w-6" />}
            title="No past sessions"
            description="Your completed session history will appear here."
          />
        ) : (
          <div className="space-y-4">
            {pastSessions.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </div>
        )}
      </DashboardSection>
    </div>
  );
}
