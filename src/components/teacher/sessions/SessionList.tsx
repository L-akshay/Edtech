"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Video, CalendarIcon, MoreHorizontal, Clock, Users } from "lucide-react";
import Link from "next/link";
import { ScheduleSessionDialog } from "./ScheduleSessionDialog";
import { SessionLifecycleButtons } from "./SessionLifecycleButtons";

import { isWithinMinutes } from "@/lib/datetime";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Session {
  id: string;
  title: string;
  scheduledStart: string;
  scheduledEnd: string;
  status: string;
  _count?: {
    attendance: number;
  };
}

function SessionStatusBadge({ status }: { status: string }) {
  if (status === "LIVE") {
    return (
      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
        LIVE
      </Badge>
    );
  }
  if (status === "SCHEDULED") return <Badge variant="default">Scheduled</Badge>;
  if (status === "COMPLETED") return <Badge variant="secondary">Completed</Badge>;
  if (status === "CANCELLED")
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Cancelled
      </Badge>
    );
  return <Badge variant="outline">{status}</Badge>;
}

export function SessionList({ courseId }: { courseId: string }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/teacher/courses/${courseId}/sessions`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (error) {
      console.error("Failed to fetch sessions", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [courseId]);

  const now = new Date();

  const liveSessions = sessions.filter((s) => s.status === "LIVE");
  const upcomingSessions = sessions.filter(
    (s) =>
      s.status === "SCHEDULED" &&
      new Date(s.scheduledEnd).getTime() >= now.getTime()
  );
  const pastSessions = sessions.filter(
    (s) =>
      s.status === "COMPLETED" ||
      s.status === "CANCELLED" ||
      (s.status === "SCHEDULED" &&
        new Date(s.scheduledEnd).getTime() < now.getTime())
  );

  const renderSessionCard = (session: Session) => {
    const startDate = new Date(session.scheduledStart);
    const endDate = new Date(session.scheduledEnd);
    const durationMinutes = Math.round(
      (endDate.getTime() - startDate.getTime()) / 60000
    );
    const isActive =
      session.status === "SCHEDULED" || session.status === "LIVE";

    return (
      <div
        key={session.id}
        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg bg-card gap-4"
      >
        <div className="flex flex-col space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium">{session.title}</span>
            <SessionStatusBadge status={session.status} />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarIcon className="h-3.5 w-3.5" />
              {format(startDate, "MMM d, yyyy")}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {format(startDate, "h:mm a")} ({durationMinutes} min)
            </span>
            {session.status === "COMPLETED" && session._count && (
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {session._count.attendance} attended
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {session.status === "COMPLETED" && (
            <Button asChild size="sm" variant="outline">
              <Link href={`/teacher/sessions/${session.id}/attendance`}>
                <Users className="mr-2 h-3.5 w-3.5" />
                Attendance
              </Link>
            </Button>
          )}

          {isActive && (
            <>
              {session.status === "LIVE" ? (
                <Button asChild size="sm" className="btn-dark">
                  <Link href={`/classroom/${session.id}`}>
                    <Video className="mr-2 h-4 w-4" />
                    Join
                  </Link>
                </Button>
              ) : (
                <Button asChild size="sm" variant={isWithinMinutes(startDate, 15) ? "default" : "outline"} className={isWithinMinutes(startDate, 15) ? "btn-dark" : ""}>
                  <Link href={`/classroom/${session.id}`}>
                    <Video className="mr-2 h-4 w-4" />
                    {isWithinMinutes(startDate, 15) ? "Enter" : "Manage"}
                  </Link>
                </Button>
              )}
              <SessionLifecycleButtons
                sessionId={session.id}
                status={session.status}
              />
            </>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem disabled>Edit Session</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Class Sessions</h3>
        <ScheduleSessionDialog courseId={courseId} onSuccess={fetchSessions} />
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">
          Loading sessions…
        </div>
      ) : (
        <>
          {liveSessions.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-green-700 uppercase tracking-wider">
                🔴 Live Now
              </h4>
              {liveSessions.map(renderSessionCard)}
            </div>
          )}

          <div className="space-y-4">
            <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
              Upcoming ({upcomingSessions.length})
            </h4>
            {upcomingSessions.length === 0 ? (
              <div className="text-center py-6 border rounded-lg bg-muted/20 border-dashed">
                <p className="text-sm text-muted-foreground">
                  No upcoming sessions.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingSessions.map(renderSessionCard)}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
              Past ({pastSessions.length})
            </h4>
            {pastSessions.length === 0 ? (
              <div className="text-center py-6 border rounded-lg bg-muted/20 border-dashed">
                <p className="text-sm text-muted-foreground">
                  No past sessions.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pastSessions.map(renderSessionCard)}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
