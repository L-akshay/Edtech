"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, Clock, Loader2, Radio, Video } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  endSession,
  recordJoin,
  recordLeave,
  startSession,
} from "@/app/(dashboard)/classroom/actions";

const JitsiMeeting = dynamic(
  () => import("@jitsi/react-sdk").then((mod) => mod.JitsiMeeting),
  { ssr: false }
);

type JitsiApi = {
  addEventListener?: (event: string, handler: () => void) => void;
};

interface ClassroomClientProps {
  sessionId: string;
  sessionTitle: string;
  sessionStatus: string;
  courseTitle: string;
  teacherName: string;
  scheduledStart: string;
  scheduledEnd: string;
  startedAt: string | null;
  jitsiRoom: string;
  userName: string;
  userEmail: string;
  roleLabel: string;
  isTeacher: boolean;
  dashboardHref: string;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function useElapsedTime(startedAt: string | null): string {
  const [elapsed, setElapsed] = useState("0:00");

  useEffect(() => {
    if (!startedAt) return;

    const start = new Date(startedAt).getTime();

    const tick = () => {
      const secs = Math.floor((Date.now() - start) / 1000);
      const minutes = Math.floor(secs / 60);
      const seconds = secs % 60;
      setElapsed(`${minutes}:${seconds.toString().padStart(2, "0")}`);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  return elapsed;
}

export function ClassroomClient({
  sessionId,
  sessionTitle,
  sessionStatus: initialStatus,
  courseTitle,
  teacherName,
  scheduledStart,
  scheduledEnd,
  startedAt: initialStartedAt,
  jitsiRoom,
  userName,
  userEmail,
  roleLabel,
  isTeacher,
  dashboardHref,
}: ClassroomClientProps) {
  const [status, setStatus] = useState(initialStatus);
  const [startedAt, setStartedAt] = useState(initialStartedAt);
  const [jitsiLoaded, setJitsiLoaded] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const apiRef = useRef<unknown>(null);
  const attendanceRecorded = useRef(false);
  const elapsed = useElapsedTime(startedAt);

  useEffect(() => {
    const handleUnload = () => {
      const url = `/api/classroom/leave?sessionId=${sessionId}`;
      navigator.sendBeacon(url);
    };

    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      recordLeave(sessionId).catch(() => {});
    };
  }, [sessionId]);

  const handleStartClass = useCallback(async () => {
    setIsStarting(true);
    try {
      const result = await startSession(sessionId);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      setStatus("LIVE");
      setStartedAt(new Date().toISOString());
      toast.success("Class started! Students can now join.");
    } catch {
      toast.error("Failed to start class. Please try again.");
    } finally {
      setIsStarting(false);
    }
  }, [sessionId]);

  const handleEndClass = useCallback(async () => {
    setIsEnding(true);
    try {
      const result = await endSession(sessionId);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      setHasEnded(true);
      toast.success("Class ended. Attendance has been recorded.");
    } catch {
      toast.error("Failed to end class. Please try again.");
    } finally {
      setIsEnding(false);
    }
  }, [sessionId]);

  if (hasEnded) {
    return (
      <div className="islamic-pattern flex min-h-screen items-center justify-center p-6">
        <div className="max-w-lg rounded-2xl border border-border/80 bg-card px-6 py-12 text-center shadow-xl shadow-primary/10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary">Class Ended</h1>
          <p className="mt-4 text-muted-foreground">
            The session has been marked as completed and attendance has been
            recorded.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild className="btn-dark">
              <Link href={`/teacher/sessions/${sessionId}/attendance`}>
                View Attendance
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={dashboardHref}>Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isLive = status === "LIVE";
  const isScheduled = status === "SCHEDULED";

  return (
    <div className="h-[100svh] min-h-[100svh] w-screen overflow-hidden bg-black">
      <header className="h-14 w-full border-b border-border/80 bg-white/95 px-2 shadow-sm shadow-primary/5 backdrop-blur-xl sm:px-4">
        <div className="flex h-full min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0"
            >
              <Link href={dashboardHref} aria-label="Back to dashboard">
                <ChevronLeft className="h-5 w-5" />
              </Link>
            </Button>

            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="truncate text-sm font-bold text-primary sm:text-base">
                  {sessionTitle}
                </h1>
                {isLive && (
                  <span className="hidden shrink-0 sm:inline-flex">
                    <StatusBadge status="active" className="gap-1">
                      <Radio className="h-3 w-3 animate-pulse" />
                      LIVE
                    </StatusBadge>
                  </span>
                )}
                {isScheduled && (
                  <span className="hidden shrink-0 sm:inline-flex">
                    <StatusBadge status="pending">SCHEDULED</StatusBadge>
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {courseTitle} - {teacherName}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-3 text-xs text-muted-foreground lg:flex">
              <span className="flex items-center gap-1">
                <Video className="h-4 w-4" />
                {formatTime(scheduledStart)} - {formatTime(scheduledEnd)}
              </span>
              {isLive && startedAt && (
                <span className="flex items-center gap-1 font-medium text-green-600">
                  <Clock className="h-4 w-4" />
                  {elapsed}
                </span>
              )}
            </div>

            <span className="shrink-0 rounded-full border border-accent/25 bg-accent/15 px-2 py-1 text-[10px] font-bold uppercase text-primary sm:text-xs">
              {roleLabel}
            </span>

            {isTeacher && isScheduled && (
              <Button
                size="sm"
                className="btn-dark h-9 px-2 sm:px-3"
                onClick={handleStartClass}
                disabled={isStarting}
              >
                {isStarting ? (
                  <Loader2 className="h-4 w-4 animate-spin sm:mr-2" />
                ) : (
                  <Radio className="h-4 w-4 sm:mr-2" />
                )}
                <span className="hidden sm:inline">Start Class</span>
                <span className="sm:hidden">Start</span>
              </Button>
            )}

            {isTeacher && isLive && (
              <Button
                size="sm"
                variant="destructive"
                className="h-9 px-2 sm:px-3 shadow-sm shadow-destructive/20"
                onClick={handleEndClass}
                disabled={isEnding}
              >
                {isEnding ? (
                  <Loader2 className="h-4 w-4 animate-spin sm:mr-2" />
                ) : null}
                <span className="hidden sm:inline">End Class</span>
                <span className="sm:hidden">End</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="h-[calc(100svh-3.5rem)] w-screen overflow-hidden bg-black">
        <div className="relative h-full w-full overflow-hidden bg-black">
          {!jitsiLoaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-primary text-accent">
              <div className="flex flex-col items-center gap-4">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
                <p className="text-sm font-semibold uppercase tracking-wider">
                  Preparing Classroom...
                </p>
              </div>
            </div>
          )}

          {isTeacher && isScheduled && jitsiLoaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70">
              <div className="max-w-md space-y-4 rounded-2xl border border-white/10 bg-primary/90 px-6 py-8 text-center text-white shadow-2xl">
                <p className="font-serif text-2xl font-bold">
                  Click &ldquo;Start Class&rdquo; above to begin the session
                </p>
                <p className="text-sm text-white/60">
                  Students will see a waiting screen until you start
                </p>
              </div>
            </div>
          )}

          <JitsiMeeting
            domain="meet.jit.si"
            roomName={jitsiRoom}
            configOverwrite={{
              prejoinPageEnabled: false,
              startWithAudioMuted: true,
              startWithVideoMuted: true,
              disableInviteFunctions: true,
              enableWelcomePage: false,
            }}
            interfaceConfigOverwrite={{
              DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
            }}
            userInfo={{
              displayName: userName,
              email: userEmail,
            }}
            onApiReady={(api) => {
              apiRef.current = api;
              setJitsiLoaded(true);
              const jitsiApi = api as JitsiApi;
              jitsiApi.addEventListener?.("videoConferenceJoined", () => {
                if (attendanceRecorded.current) return;
                attendanceRecorded.current = true;
                recordJoin(sessionId).catch(() => {
                  // Non-critical; keep the classroom usable if attendance logging fails.
                });
              });
            }}
            getIFrameRef={(iframeRef) => {
              iframeRef.style.height = "100%";
              iframeRef.style.width = "100%";
            }}
          />
        </div>
      </main>
    </div>
  );
}
