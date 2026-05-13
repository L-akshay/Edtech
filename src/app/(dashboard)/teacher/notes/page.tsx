import Link from "next/link";
import { format } from "date-fns";
import { BookOpen, FileText } from "lucide-react";

import { db } from "@/lib/db";
import { plainTextExcerpt } from "@/lib/markdown";
import { requireTeacher } from "@/lib/auth-helpers";
import { CreateNoteDialog } from "@/components/teacher/notes/CreateNoteDialog";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardSection } from "@/components/ui/DashboardSection";
import { PremiumCard } from "@/components/ui/PremiumCard";

export default async function TeacherNotesPage() {
  const session = await requireTeacher();
  const teacherId = session.user.id;

  const [courses, notes] = await Promise.all([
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
    db.note.findMany({
      where: {
        authorId: teacherId,
        course: { teacherId },
      },
      orderBy: { createdAt: "desc" },
      include: {
        course: { select: { id: true, title: true } },
        session: { select: { title: true, scheduledStart: true } },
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
        title="Notes & Resources"
        description="Course-scoped notes, resources, and private teacher references."
        action={
          <CreateNoteDialog
            courses={courseOptions}
            triggerLabel="Add Note / Resource"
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
      ) : notes.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No notes yet"
          description="Add notes or resources after choosing the course they belong to."
          action={
            <CreateNoteDialog
              courses={courseOptions}
              triggerLabel="Add Note / Resource"
              triggerVariant="default"
              triggerClassName="btn-dark"
            />
          }
        />
      ) : (
        <DashboardSection
          title="All Notes"
          description="Students only see course/public notes from courses they are actively enrolled in."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            {notes.map((note) => (
              <PremiumCard key={note.id} hoverEffect className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{note.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {note.content
                        ? plainTextExcerpt(note.content, 160)
                        : "Resource link attached."}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {note.visibility.toLowerCase()}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <Badge variant="outline">
                    {note.course?.title ?? "Course"}
                  </Badge>
                  <Badge variant="outline">
                    {note.session?.title ?? "Course-level"}
                  </Badge>
                  <Badge variant="secondary">
                    {format(note.createdAt, "MMM d, yyyy")}
                  </Badge>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link
                    href={
                      note.courseId
                        ? `/teacher/courses/${note.courseId}?tab=notes`
                        : "/teacher/notes"
                    }
                  >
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
