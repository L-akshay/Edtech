import { db } from "@/lib/db";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Users, BookOpen, GraduationCap, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth-helpers";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    totalCourses,
    activeEnrollments,
    upcomingSessions
  ] = await Promise.all([
    db.user.count(),
    db.course.count(),
    db.enrollment.count({ where: { status: "ACTIVE" } }),
    db.classSession.count({
      where: {
        scheduledStart: {
          gte: now,
          lte: weekFromNow
        }
      }
    })
  ]);

  const recentUsers = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });

  const nextSessions = await db.classSession.findMany({
    where: { scheduledStart: { gte: now } },
    orderBy: { scheduledStart: "asc" },
    take: 5,
    include: { course: { select: { title: true } } }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Total Users" 
          value={totalUsers} 
          icon={Users} 
        />
        <StatsCard 
          title="Total Courses" 
          value={totalCourses} 
          icon={BookOpen} 
        />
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentUsers.map(user => (
                <div key={user.id} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">{user.role}</div>
                </div>
              ))}
              {recentUsers.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No users found.</p>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Upcoming Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {nextSessions.map(session => (
                <div key={session.id} className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{session.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {session.course.title} • {new Date(session.scheduledStart).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {nextSessions.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming sessions.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
