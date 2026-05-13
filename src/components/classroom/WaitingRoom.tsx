"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock, Hourglass, User } from "lucide-react";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { Button } from "@/components/ui/button";

interface WaitingRoomProps {
  sessionTitle: string;
  courseTitle: string;
  teacherName: string;
  scheduledStart: string;
  dashboardHref: string;
  mode?: "early" | "awaiting-teacher";
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "Starting soon...";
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
  mode = "early",
}: WaitingRoomProps) {
  const startTime = new Date(scheduledStart).getTime();
  const [msLeft, setMsLeft] = useState(() => startTime - Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = startTime - Date.now();
      setMsLeft(remaining);

      if (mode === "early" && remaining <= 15 * 60 * 1000) {
        window.location.reload();
      }

      if (mode === "awaiting-teacher") {
        window.location.reload();
      }
    }, mode === "awaiting-teacher" ? 15000 : 1000);

    return () => clearInterval(interval);
  }, [mode, startTime]);

  return (
    <PremiumCard className="mx-auto max-w-lg space-y-6 py-12 text-center">
      <div className="flex justify-center">
        <span className="relative flex h-14 w-14">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/40 opacity-75" />
          <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-full border border-accent/25 bg-accent/20 text-primary">
            <Hourglass className="h-6 w-6" />
          </span>
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {mode === "awaiting-teacher" ? "Teacher Not Started Yet" : "Waiting Room"}
        </p>
        <h1 className="font-serif text-3xl font-bold text-primary">
          {sessionTitle}
        </h1>
        <p className="text-muted-foreground">{courseTitle}</p>
      </div>

      <div className="space-y-1 rounded-2xl border border-accent/25 bg-accent/10 px-6 py-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {mode === "awaiting-teacher" ? "Checking class status" : "Class starts in"}
        </p>
        <p className="font-mono text-3xl font-bold tabular-nums text-primary">
          {mode === "awaiting-teacher" ? "Please wait..." : formatCountdown(msLeft)}
        </p>
        <p className="text-xs text-muted-foreground">
          {mode === "awaiting-teacher"
            ? "This page will open automatically once your teacher starts the class"
            : "You can join once your teacher starts the class near the scheduled time"}
        </p>
      </div>

      <div className="space-y-2 rounded-2xl border bg-muted/20 p-4 text-left text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 shrink-0 text-accent" />
          <span>
            Teacher:{" "}
            <span className="font-medium text-foreground">{teacherName}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-accent" />
          <span>{formatScheduledTime(scheduledStart)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-accent" />
          <span>This page will automatically open when it is time to join</span>
        </div>
      </div>

      <Button asChild variant="outline" className="w-full">
        <Link href={dashboardHref}>Back to Dashboard</Link>
      </Button>
    </PremiumCard>
  );
}
