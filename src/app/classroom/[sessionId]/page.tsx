import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Ban, CheckCircle2 } from "lucide-react";
import { ClassroomClient } from "@/components/classroom/ClassroomClient";
import { WaitingRoom } from "@/components/classroom/WaitingRoom";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { minutesUntil } from "@/lib/datetime";
import { requireFreshUser } from "@/lib/auth-helpers";

const JOIN_WINDOW_MINUTES = 15;

export default async function ClassroomPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const authSession = await requireFreshUser();
  const userId = authSession.user.id;
  const userRole = authSession.user.role;

  const classSession = await db.classSession.findUnique({
    where: { id: sessionId },
    include: {
      course: {
        include: {
          teacher: { select: { id: true, name: true } },
          enrollments: {
            where: {
              studentId: userId,
              status: "ACTIVE",
              OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
            },
          },
        },
      },
    },
  });

  if (!classSession) notFound();

  const isTeacher = classSession.course.teacherId === userId;
  const isEnrolledStudent = classSession.course.enrollments.length > 0;
  const isAdmin = userRole === "ADMIN" || userRole === "SUPER_ADMIN";

  if (!isTeacher && !isEnrolledStudent && !isAdmin) {
    redirect("/unauthorized");
  }

  const dashboardHref =
    userRole === "STUDENT"
      ? "/student"
      : userRole === "TEACHER"
        ? "/teacher/sessions"
        : "/admin";

  if (classSession.status === "CANCELLED") {
    return (
      <ScreenShell>
        <PremiumCard className="max-w-lg mx-auto text-center space-y-4 py-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Ban className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Class Cancelled</h1>
          <p className="text-muted-foreground">
            This session has been cancelled. Please contact your teacher for
            more information.
          </p>
          <Button asChild className="btn-dark mt-2">
            <Link href={dashboardHref}>Back to Dashboard</Link>
          </Button>
        </PremiumCard>
      </ScreenShell>
    );
  }

  if (classSession.status === "COMPLETED") {
    return (
      <ScreenShell>
        <PremiumCard className="max-w-lg mx-auto text-center space-y-4 py-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Class Ended</h1>
          <p className="text-muted-foreground">
            This session has ended. Check your schedule for upcoming classes.
          </p>
          <Button asChild className="btn-dark mt-2">
            <Link href={dashboardHref}>Back to Dashboard</Link>
          </Button>
        </PremiumCard>
      </ScreenShell>
    );
  }

  if (classSession.status === "SCHEDULED") {
    // Teachers/admins: allow through to the classroom to start the class
    if (isTeacher || isAdmin) {
      const roleLabel = isTeacher ? "Teacher" : "Admin";
      return (
        <ClassroomClient
          sessionId={classSession.id}
          sessionTitle={classSession.title}
          sessionStatus={classSession.status}
          courseTitle={classSession.course.title}
          teacherName={classSession.course.teacher.name}
          scheduledStart={classSession.scheduledStart.toISOString()}
          scheduledEnd={classSession.scheduledEnd.toISOString()}
          startedAt={classSession.startedAt?.toISOString() ?? null}
          jitsiRoom={classSession.jitsiRoom}
          userName={authSession.user.name ?? "Guest"}
          userEmail={authSession.user.email ?? ""}
          roleLabel={roleLabel}
          isTeacher={true}
          dashboardHref={dashboardHref}
        />
      );
    }

    // Student: check if window has passed
    if (classSession.scheduledEnd.getTime() < Date.now()) {
      return (
        <ScreenShell>
          <PremiumCard className="max-w-lg mx-auto text-center space-y-4 py-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              Class Window Closed
            </h1>
            <p className="text-muted-foreground">
              This scheduled class is no longer available to join. Please check
              your schedule for the next session.
            </p>
            <Button asChild className="btn-dark mt-2">
              <Link href={dashboardHref}>Back to Dashboard</Link>
            </Button>
          </PremiumCard>
        </ScreenShell>
      );
    }

    const minsUntil = minutesUntil(classSession.scheduledStart);
    const waitingMode =
      minsUntil > JOIN_WINDOW_MINUTES ? "early" : "awaiting-teacher";

    return (
      <ScreenShell>
        <WaitingRoom
          sessionTitle={classSession.title}
          courseTitle={classSession.course.title}
          teacherName={classSession.course.teacher.name}
          scheduledStart={classSession.scheduledStart.toISOString()}
          dashboardHref={dashboardHref}
          mode={waitingMode}
        />
      </ScreenShell>
    );
  }

  const roleLabel = isTeacher ? "Teacher" : isAdmin ? "Admin" : "Student";

  return (
    <ClassroomClient
      sessionId={classSession.id}
      sessionTitle={classSession.title}
      sessionStatus={classSession.status}
      courseTitle={classSession.course.title}
      teacherName={classSession.course.teacher.name}
      scheduledStart={classSession.scheduledStart.toISOString()}
      scheduledEnd={classSession.scheduledEnd.toISOString()}
      startedAt={classSession.startedAt?.toISOString() ?? null}
      jitsiRoom={classSession.jitsiRoom}
      userName={authSession.user.name ?? "Guest"}
      userEmail={authSession.user.email ?? ""}
      roleLabel={roleLabel}
      isTeacher={isTeacher || isAdmin}
      dashboardHref={dashboardHref}
    />
  );
}

function ScreenShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="islamic-pattern flex min-h-screen items-center justify-center p-6">
      {children}
    </div>
  );
}
