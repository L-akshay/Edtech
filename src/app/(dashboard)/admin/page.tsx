import Link from "next/link";
import {
  BookOpen,
  Calendar,
  GraduationCap,
  Plus,
  UserPlus,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-helpers";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { DashboardSection } from "@/components/ui/DashboardSection";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [totalUsers, totalCourses, activeEnrollments, upcomingSessions] =
    await Promise.all([
      db.user.count(),
      db.course.count(),
      db.enrollment.count({ where: { status: "ACTIVE" } }),
      db.classSession.count({
        where: {
          scheduledStart: {
            gte: now,
            lte: weekFromNow,
          },
        },
      }),
    ]);

  const recentUsers = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  const nextSessions = await db.classSession.findMany({
    where: { scheduledStart: { gte: now } },
    orderBy: { scheduledStart: "asc" },
    take: 5,
    include: { course: { select: { title: true } } },
  });
  const quickActions = [
    { label: "Create User", href: "/admin/users/new", icon: UserPlus },
    { label: "Manage Users", href: "/admin/users", icon: Users },
    { label: "Create Enrollment", href: "/admin/enrollments/new", icon: Plus },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Monitor QuranLearn operations, users, enrollments, and upcoming live sessions."
        action={
          <Button asChild className="btn-dark">
            <Link href="/admin/users/new">
              <UserPlus className="h-4 w-4" />
              Create User
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Total Users" value={totalUsers} icon={Users} />
        <StatsCard title="Total Courses" value={totalCourses} icon={BookOpen} />
        <StatsCard
          title="Active Enrollments"
          value={activeEnrollments}
          icon={GraduationCap}
        />
        <StatsCard
          title="Sessions Next 7 Days"
          value={upcomingSessions}
          icon={Calendar}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {quickActions.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="premium-surface hover-lift flex items-center gap-4 rounded-2xl p-5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-bold text-primary">{label}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-7">
        <DashboardSection
          title="Recent Registrations"
          description="Newest accounts created in the platform."
          className="lg:col-span-4"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/users">View users</Link>
            </Button>
          }
        >
          <PremiumCard className="p-0">
            {recentUsers.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No users yet"
                description="Created students, teachers, and admins will appear here."
                action={
                  <Button asChild variant="outline">
                    <Link href="/admin/users/new">Create first user</Link>
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-border/70">
                {recentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-primary">
                        {user.name || "Unnamed user"}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <StatusBadge status="default">{user.role}</StatusBadge>
                  </div>
                ))}
              </div>
            )}
          </PremiumCard>
        </DashboardSection>

        <DashboardSection
          title="Upcoming Sessions"
          description="Next live classes across all courses."
          className="lg:col-span-3"
        >
          <PremiumCard className="p-0">
            {nextSessions.length === 0 ? (
              <EmptyState
                icon={<Calendar className="h-6 w-6" />}
                title="No sessions scheduled"
                description="Scheduled live Quran classes will show up here."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {nextSessions.map((session) => (
                  <div key={session.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-primary">
                          {session.title}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {session.course.title}
                        </p>
                      </div>
                      <StatusBadge status="scheduled">
                        {session.status}
                      </StatusBadge>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {new Date(session.scheduledStart).toLocaleString()}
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
