import { db } from "@/lib/db";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Users, BookOpen, Calendar, CheckCircle, Video } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireTeacher } from "@/lib/auth-helpers";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
    completedSessionsThisMonth
  ] = await Promise.all([
    db.course.count({ where: { teacherId: userId } }),
    db.enrollment.count({
      where: {
        course: { teacherId: userId },
        status: "ACTIVE",
      }
    }),
    db.classSession.count({
      where: {
        course: { teacherId: userId },
        scheduledStart: {
          gte: now,
          lte: weekFromNow
        }
      }
    }),
    db.classSession.count({
      where: {
        course: { teacherId: userId },
        status: "COMPLETED",
        scheduledStart: {
          gte: startOfMonth
        }
      }
    })
  ]);

  const upcomingSessions = await db.classSession.findMany({
    where: {
      course: { teacherId: userId },
      status: { in: ["SCHEDULED", "LIVE"] },
      scheduledStart: { gte: now }
    },
    orderBy: { scheduledStart: "asc" },
    take: 5,
    include: { course: { select: { title: true } } }
  });

  const recentEnrollments = await db.enrollment.findMany({
    where: {
      course: { teacherId: userId },
      status: "ACTIVE"
    },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      student: { select: { name: true, email: true } },
      course: { select: { title: true } }
    }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Teacher Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Total Courses" 
          value={totalCourses} 
          icon={BookOpen} 
        />
        <StatsCard 
          title="Active Students" 
          value={activeEnrollments} 
          icon={Users} 
        />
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Sessions</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/teacher/sessions">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingSessions.map(session => (
                <div key={session.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium leading-none">{session.title}</p>
                      {session.status === "LIVE" && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                          LIVE
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {session.course.title} • {new Date(session.scheduledStart).toLocaleString()}
                    </p>
                  </div>
                  <Button asChild size="sm" className="btn-dark">
                    <Link href={`/classroom/${session.id}`}>
                      <Video className="mr-2 h-4 w-4" />
                      {session.status === "LIVE" ? "Join Class" : "Start Class"}
                    </Link>
                  </Button>
                </div>
              ))}
              {upcomingSessions.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming sessions scheduled.</p>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Enrollments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentEnrollments.map(enrollment => (
                <div key={enrollment.id} className="flex flex-col space-y-1 border-b pb-4 last:border-0 last:pb-0">
                  <p className="font-medium leading-none">{enrollment.student.name}</p>
                  <p className="text-sm text-muted-foreground">{enrollment.student.email}</p>
                  <div className="mt-2">
                    <Badge variant="secondary" className="text-xs font-normal">
                      {enrollment.course.title}
                    </Badge>
                  </div>
                </div>
              ))}
              {recentEnrollments.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No recent enrollments.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
