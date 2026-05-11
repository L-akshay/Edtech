import Link from "next/link";
import { BookOpen, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

export default async function StudentCoursesPage() {
  const session = await requireStudent();
  const studentId = session.user.id;
  const now = new Date();

  const enrollments = await db.enrollment.findMany({
    where: {
      studentId,
      status: { in: ["ACTIVE", "COMPLETED"] },
      OR: [
        { status: "COMPLETED" },
        { expiresAt: null },
        { expiresAt: { gte: now } },
      ],
    },
    orderBy: { createdAt: "desc" },
    include: {
      course: {
        include: {
          teacher: {
            select: { name: true },
          },
          sessions: {
            select: {
              id: true,
              attendance: {
                where: { studentId },
                select: { id: true, status: true },
              },
            },
          },
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Courses</h1>
        <p className="text-muted-foreground">
          Your active and completed course enrollments.
        </p>
      </div>

      {enrollments.length === 0 ? (
        <Card>
          <CardContent className="flex min-h-[240px] flex-col items-center justify-center gap-4 text-center">
            <BookOpen className="h-10 w-10 text-muted-foreground" />
            <div>
              <p className="font-medium">You're not enrolled in any courses yet.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Contact us to get started.
              </p>
            </div>
            <Button asChild className="btn-dark">
              <Link href="/contact">Contact us</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {enrollments.map((enrollment) => {
            const totalSessions = enrollment.course.sessions.length;
            const attendedSessions = enrollment.course.sessions.filter(
              (classSession) =>
                classSession.attendance.some((record) =>
                  ["PRESENT", "LATE"].includes(record.status)
                )
            ).length;

            return (
              <Card key={enrollment.id}>
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle>{enrollment.course.title}</CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {enrollment.course.teacher.name}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {formatLabel(enrollment.status)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center justify-between rounded-lg bg-muted/40 p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Progress</p>
                        <p className="text-xs text-muted-foreground">
                          Sessions attended
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold">
                      {attendedSessions} / {totalSessions}
                    </p>
                  </div>

                  <Button asChild className="btn-dark w-full">
                    <Link href={`/student/courses/${enrollment.courseId}`}>
                      View course
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
