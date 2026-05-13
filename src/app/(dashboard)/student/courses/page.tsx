import Link from "next/link";
import { BookOpen, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";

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
      status: "ACTIVE",
      OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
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
      <PageHeader
        title="My Courses"
        description="Your active Quran course enrollments."
      />

      {enrollments.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No courses yet"
          description="Contact us to get started with your first Quran course."
          action={
            <Button asChild className="btn-dark">
              <Link href="/contact">Contact us</Link>
            </Button>
          }
        />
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
              <Card key={enrollment.id} className="hover-lift">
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
                  <div className="flex items-center justify-between rounded-2xl border border-border/80 bg-muted/40 p-4">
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
