"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock, User } from "lucide-react";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { Button } from "@/components/ui/button";

interface WaitingRoomProps {
  sessionTitle: string;
  courseTitle: string;
  teacherName: string;
  scheduledStart: string; // ISO string
  dashboardHref: string;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "Starting soon…";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
}

function formatScheduledTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function WaitingRoom({
  sessionTitle,
  courseTitle,
  teacherName,
  scheduledStart,
  dashboardHref,
}: WaitingRoomProps) {
  const startTime = new Date(scheduledStart).getTime();
  const [msLeft, setMsLeft] = useState(() => startTime - Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = startTime - Date.now();
      setMsLeft(remaining);

      // When the join window opens (15 min before), reload the page so the
      // server re-evaluates access and shows the classroom.
      if (remaining <= 15 * 60 * 1000) {
        window.location.reload();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <PremiumCard className="max-w-lg mx-auto text-center space-y-6 py-12">
      {/* Animated pulse indicator */}
      <div className="flex justify-center">
        <span className="relative flex h-14 w-14">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent/40 opacity-75" />
          <span className="relative inline-flex rounded-full h-14 w-14 bg-accent/20 items-center justify-center text-2xl">
            🕌
          </span>
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Waiting Room
        </p>
        <h1 className="text-2xl font-bold text-foreground">{sessionTitle}</h1>
        <p className="text-muted-foreground">{courseTitle}</p>
      </div>

      {/* Countdown */}
      <div className="rounded-xl bg-muted/40 border px-6 py-4 space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">
          Class starts in
        </p>
        <p className="text-3xl font-mono font-bold text-primary tabular-nums">
          {formatCountdown(msLeft)}
        </p>
        <p className="text-xs text-muted-foreground">
          You can join 15 minutes before the scheduled time
        </p>
      </div>

      {/* Session details */}
      <div className="space-y-2 text-sm text-muted-foreground text-left rounded-lg border bg-muted/20 p-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 shrink-0" />
          <span>Teacher: <span className="font-medium text-foreground">{teacherName}</span></span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0" />
          <span>{formatScheduledTime(scheduledStart)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0" />
          <span>This page will automatically open when it&apos;s time to join</span>
        </div>
      </div>

      <Button asChild variant="outline" className="w-full">
        <Link href={dashboardHref}>Back to Dashboard</Link>
      </Button>
    </PremiumCard>
  );
}
