import Link from "next/link";
import { format } from "date-fns";
import { BookOpen, ClipboardCheck } from "lucide-react";

import { db } from "@/lib/db";
import { plainTextExcerpt } from "@/lib/markdown";
import { requireTeacher } from "@/lib/auth-helpers";
import { CreateHomeworkDialog } from "@/components/teacher/homework/CreateHomeworkDialog";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardSection } from "@/components/ui/DashboardSection";
import { PremiumCard } from "@/components/ui/PremiumCard";

export default async function TeacherAssignmentsPage() {
  const session = await requireTeacher();
  const teacherId = session.user.id;

  const [courses, homework] = await Promise.all([
    db.course.findMany({
      where: { teacherId },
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
    db.homework.findMany({
      where: { course: { teacherId } },
      orderBy: { dueDate: "asc" },
      include: {
        course: { select: { id: true, title: true } },
        session: { select: { title: true, scheduledStart: true } },
        _count: { select: { submissions: true } },
      },
    }),
  ]);

  const courseOptions = courses.map((course) => ({
    id: course.id,
    title: course.title,
    sessions: course.sessions.map((classSession) => ({
      id: classSession.id,
      title: classSession.title,
      courseId: classSession.courseId,
      scheduledStart: classSession.scheduledStart.toISOString(),
    })),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments"
        description="Course-scoped homework across your assigned Quran courses."
        action={
          <CreateHomeworkDialog
            courses={courseOptions}
            triggerLabel="Create Assignment"
            triggerVariant="default"
            triggerClassName="btn-dark"
          />
        }
      />

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No courses yet"
          description="You need a course before creating sessions, assignments, or notes."
          action={
            <Button asChild className="btn-dark">
              <Link href="/teacher/courses/new">Create Course</Link>
            </Button>
          }
        />
      ) : homework.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="No assignments yet"
          description="Create your first assignment after choosing the course it belongs to."
          action={
            <CreateHomeworkDialog
              courses={courseOptions}
              triggerLabel="Create Assignment"
              triggerVariant="default"
              triggerClassName="btn-dark"
            />
          }
        />
      ) : (
        <DashboardSection
          title="All Assignments"
          description="Each assignment shows its owning course and optional session."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            {homework.map((item) => (
              <PremiumCard key={item.id} hoverEffect className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{item.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {plainTextExcerpt(item.description, 160)}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {item._count.submissions} submission
                    {item._count.submissions === 1 ? "" : "s"}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <Badge variant="outline">{item.course.title}</Badge>
                  <Badge variant="outline">
                    {item.session?.title ?? "Course-level"}
                  </Badge>
                  <Badge variant="secondary">
                    Due {format(item.dueDate, "MMM d, yyyy")}
                  </Badge>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/teacher/courses/${item.course.id}?tab=assignments`}>
                    Open Course
                  </Link>
                </Button>
              </PremiumCard>
            ))}
          </div>
        </DashboardSection>
      )}
    </div>
  );
}
