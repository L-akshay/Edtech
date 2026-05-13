import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CheckCircle,
  ClipboardCheck,
  FileText,
  Plus,
  Users,
  Video,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireTeacher } from "@/lib/auth-helpers";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { isWithinMinutes } from "@/lib/datetime";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardSection } from "@/components/ui/DashboardSection";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TeacherQuickActions } from "@/components/teacher/TeacherQuickActions";

function sessionBadgeStatus(
  status: string
): "live" | "completed" | "scheduled" | "cancelled" | "default" {
  if (status === "LIVE") return "live";
  if (status === "COMPLETED") return "completed";
  if (status === "SCHEDULED") return "scheduled";
  if (status === "CANCELLED") return "cancelled";
  return "default";
}

export default async function TeacherDashboardPage() {
  const session = await requireTeacher();
  const userId = session.user.id;
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalCourses,
    activeEnrollments,
    upcomingSessionsCount,
    completedSessionsThisMonth,
    homeworkCount,
    notesCount,
    teacherCourses,
  ] = await Promise.all([
    db.course.count({ where: { teacherId: userId } }),
    db.enrollment.count({
      where: {
        course: { teacherId: userId },
        status: "ACTIVE",
      },
    }),
    db.classSession.count({
      where: {
        course: { teacherId: userId },
        scheduledStart: {
          gte: now,
          lte: weekFromNow,
        },
      },
    }),
    db.classSession.count({
      where: {
        course: { teacherId: userId },
        status: "COMPLETED",
        scheduledStart: {
          gte: startOfMonth,
        },
      },
    }),
    db.homework.count({ where: { course: { teacherId: userId } } }),
    db.note.count({ where: { authorId: userId } }),
    db.course.findMany({
      where: { teacherId: userId },
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        sessions: {
          orderBy: { scheduledStart: "desc" },
          select: {
            id: true,
            title: true,
            courseId: true,
            scheduledStart: true,
          },
        },
      },
    }),
  ]);

  const upcomingSessions = await db.classSession.findMany({
    where: {
      course: { teacherId: userId },
      status: { in: ["SCHEDULED", "LIVE"] },
      scheduledStart: { gte: now },
    },
    orderBy: { scheduledStart: "asc" },
    take: 5,
    include: { course: { select: { title: true } } },
  });

  const recentEnrollments = await db.enrollment.findMany({
    where: {
      course: { teacherId: userId },
      status: "ACTIVE",
    },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      student: { select: { name: true, email: true } },
      course: { select: { title: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teacher Dashboard"
        description="Plan live classes, support students, and keep every course moving with calm structure."
        action={
          <Button asChild className="btn-dark">
            <Link href="/teacher/courses/new">
              <Plus className="h-4 w-4" />
              Create Course
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Total Courses" value={totalCourses} icon={BookOpen} />
        <StatsCard title="Active Students" value={activeEnrollments} icon={Users} />
        <StatsCard
          title="Sessions Next 7 Days"
          value={upcomingSessionsCount}
          icon={Calendar}
        />
        <StatsCard
          title="Sessions Completed"
          value={completedSessionsThisMonth}
          description="This month"
          icon={CheckCircle}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <PremiumCard hoverEffect className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">
              Assignment library
            </p>
            <p className="mt-1 text-2xl font-bold text-primary">
              {homeworkCount} assignments
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Create assignments inside a course, with optional session scope.
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-primary">
            <ClipboardCheck className="h-5 w-5" />
          </div>
        </PremiumCard>

        <PremiumCard hoverEffect className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">
              Notes and resources
            </p>
            <p className="mt-1 text-2xl font-bold text-primary">
              {notesCount} shared notes
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Add course-level resources or session notes after class.
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-primary">
            <FileText className="h-5 w-5" />
          </div>
        </PremiumCard>
      </div>

      <DashboardSection
        title="Quick Actions"
        description="Every action starts from a course, so content stays organized for multi-course teaching."
      >
        <PremiumCard>
          <TeacherQuickActions
            courses={teacherCourses.map((course) => ({
              id: course.id,
              title: course.title,
              sessions: course.sessions.map((classSession) => ({
                id: classSession.id,
                title: classSession.title,
                courseId: classSession.courseId,
                scheduledStart: classSession.scheduledStart.toISOString(),
              })),
            }))}
          />
        </PremiumCard>
      </DashboardSection>

      <div className="grid gap-5 lg:grid-cols-7">
        <DashboardSection
          title="Upcoming Sessions"
          description="Start live classes from here when it is time."
          className="lg:col-span-4"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/teacher/sessions">View all</Link>
            </Button>
          }
        >
          <PremiumCard className="p-0">
            {upcomingSessions.length === 0 ? (
              <EmptyState
                icon={<Calendar className="h-6 w-6" />}
                title="No upcoming sessions"
                description="Open a course to schedule a live Quran class for your students."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {upcomingSessions.map((classSession) => (
                  <div
                    key={classSession.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-primary">
                          {classSession.title}
                        </p>
                        <StatusBadge
                          status={sessionBadgeStatus(classSession.status)}
                        >
                          {classSession.status}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {classSession.course.title} -{" "}
                        {new Date(classSession.scheduledStart).toLocaleString()}
                      </p>
                    </div>
                    {classSession.status === "LIVE" ? (
                      <Button asChild size="sm" className="btn-dark">
                        <Link href={`/classroom/${classSession.id}`}>
                          <Video className="h-4 w-4" />
                          Join Class
                        </Link>
                      </Button>
                    ) : (
                      <Button asChild size="sm" variant={isWithinMinutes(classSession.scheduledStart, 15) ? "default" : "outline"} className={isWithinMinutes(classSession.scheduledStart, 15) ? "btn-dark" : ""}>
                        <Link href={`/classroom/${classSession.id}`}>
                          <Video className="h-4 w-4" />
                          {isWithinMinutes(classSession.scheduledStart, 15) ? "Start Class" : "Manage Session"}
                        </Link>
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </PremiumCard>
        </DashboardSection>

        <DashboardSection
          title="Recent Enrollments"
          description="Students recently added to your courses."
          className="lg:col-span-3"
        >
          <PremiumCard className="p-0">
            {recentEnrollments.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No active enrollments"
                description="New students assigned to your courses will appear here."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {recentEnrollments.map((enrollment) => (
                  <div key={enrollment.id} className="p-5">
                    <p className="font-semibold text-primary">
                      {enrollment.student.name || "Unnamed student"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {enrollment.student.email}
                    </p>
                    <Badge variant="secondary" className="mt-3">
                      {enrollment.course.title}
                    </Badge>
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
