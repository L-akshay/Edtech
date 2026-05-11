import { db } from "@/lib/db";
import { requireTeacher } from "@/lib/auth-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Clock, Users, Video } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { SessionLifecycleButtons } from "@/components/teacher/sessions/SessionLifecycleButtons";
import type { Prisma } from "@/generated/prisma/client";

type TeacherSession = Prisma.ClassSessionGetPayload<{
  include: {
    course: { select: { id: true; title: true } };
    _count: { select: { attendance: true } };
  };
}>;

function SessionStatusBadge({ status }: { status: string }) {
  if (status === "LIVE") {
    return (
      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
        LIVE
      </Badge>
    );
  }
  if (status === "SCHEDULED") {
    return <Badge variant="default">Scheduled</Badge>;
  }
  if (status === "COMPLETED") {
    return <Badge variant="secondary">Completed</Badge>;
  }
  if (status === "CANCELLED") {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Cancelled
      </Badge>
    );
  }
  return <Badge variant="outline">{status}</Badge>;
}

function SessionCard({ s }: { s: TeacherSession }) {
  const startDate = new Date(s.scheduledStart);
  const endDate = new Date(s.scheduledEnd);
  const durationMinutes = Math.round(
    (endDate.getTime() - startDate.getTime()) / 60000
  );
  const isActive = s.status === "SCHEDULED" || s.status === "LIVE";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg bg-card gap-4">
      <div className="flex flex-col space-y-1.5 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-base">{s.title}</span>
          <Badge
            variant="secondary"
            className="font-normal text-xs shrink-0"
          >
            {s.course.title}
          </Badge>
          <SessionStatusBadge status={s.status} />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <CalendarIcon className="h-4 w-4" />
            {format(startDate, "EEEE, MMMM d, yyyy")}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {format(startDate, "h:mm a")} ({durationMinutes} min)
          </span>
          {s.status === "COMPLETED" && (
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {s._count.attendance} attended
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {s.status === "COMPLETED" && (
          <Button asChild size="sm" variant="outline">
            <Link href={`/teacher/sessions/${s.id}/attendance`}>
              <Users className="mr-2 h-4 w-4" />
              Attendance
            </Link>
          </Button>
        )}

        {isActive && (
          <>
            <Button asChild size="sm" className="btn-dark">
              <Link href={`/classroom/${s.id}`}>
                <Video className="mr-2 h-4 w-4" />
                {s.status === "LIVE" ? "Join Class" : "Enter Classroom"}
              </Link>
            </Button>
            <SessionLifecycleButtons
              sessionId={s.id}
              status={s.status}
            />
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
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">All Sessions</h1>
      </div>

      {liveSessions.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2 text-green-700">
            🔴 Live Now
          </h2>
          <div className="space-y-4">
            {liveSessions.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">
          Upcoming Sessions
        </h2>
        {upcomingSessions.length === 0 ? (
          <div className="text-center py-10 border rounded-lg bg-muted/20 border-dashed">
            <p className="text-muted-foreground">
              No upcoming sessions. Go to a course to schedule one.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingSessions.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-semibold border-b pb-2">Past Sessions</h2>
        {pastSessions.length === 0 ? (
          <div className="text-center py-10 border rounded-lg bg-muted/20 border-dashed">
            <p className="text-muted-foreground">No past sessions.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pastSessions.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
