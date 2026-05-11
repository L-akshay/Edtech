import { requireCourseOwnership } from "@/lib/auth-helpers";
import { EditCourseForm } from "@/components/teacher/courses/EditCourseForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/lib/db";
import { SessionList } from "@/components/teacher/sessions/SessionList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { CreateNoteDialog } from "@/components/teacher/notes/CreateNoteDialog";
import { CreateHomeworkDialog } from "@/components/teacher/homework/CreateHomeworkDialog";
import { FileText, BookOpen, Users, CheckSquare } from "lucide-react";
import { format } from "date-fns";
import { plainTextExcerpt } from "@/lib/markdown";
import { GradingPanel } from "@/components/teacher/homework/GradingPanel";

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = await requireCourseOwnership(id);

  const [courseDetails, notes, sessions, enrollments] = await Promise.all([
    db.course.findUnique({
      where: { id },
      include: {
        _count: {
          select: { enrollments: { where: { status: "ACTIVE" } } },
        },
      },
    }),
    db.note.findMany({
      where: { courseId: id },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { name: true } },
        session: { select: { title: true } },
      },
    }),
    db.classSession.findMany({
      where: { courseId: id },
      orderBy: { scheduledStart: "asc" },
      select: { id: true, title: true, scheduledStart: true },
    }),
    db.enrollment.findMany({
      where: { courseId: id, status: "ACTIVE" },
      include: {
        student: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!courseDetails) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
          <p className="text-muted-foreground mt-1">
            Manage course syllabus, schedule sessions, and view students.
          </p>
        </div>
      </div>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="homework">Homework</TabsTrigger>
          <TabsTrigger value="students">
            Students ({courseDetails._count.enrollments})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6">
          <EditCourseForm course={courseDetails} />
        </TabsContent>

        <TabsContent value="sessions" className="mt-6">
          <SessionList courseId={course.id} />
        </TabsContent>

        {/* ── Notes tab ─────────────────────────────────────────────────── */}
        <TabsContent value="notes" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Course Notes</h3>
            <CreateNoteDialog courseId={id} />
          </div>

          {notes.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No notes yet"
              description="Create notes to share resources with your students."
            />
          ) : (
            <div className="space-y-3">
              {notes.map((note) => (
                <div key={note.id} className="rounded-lg border bg-card p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{note.title}</p>
                      {note.session && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Session: {note.session.title}
                        </p>
                      )}
                    </div>
                    <Badge variant="secondary">{note.visibility.toLowerCase()}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {plainTextExcerpt(note.content, 150)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(note.createdAt, "MMM d, yyyy")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── Homework tab ──────────────────────────────────────────────── */}
        <TabsContent value="homework" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Homework Assignments</h3>
          </div>

          {sessions.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No sessions yet"
              description="Schedule sessions first, then add homework to them."
            />
          ) : (
            <HomeworkByCourse courseId={id} sessions={sessions} />
          )}
        </TabsContent>

        {/* ── Students tab ──────────────────────────────────────────────── */}
        <TabsContent value="students" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Enrolled Students</CardTitle>
            </CardHeader>
            <CardContent>
              {enrollments.length === 0 ? (
                <EmptyState
                  icon={<Users className="h-5 w-5" />}
                  title="No students enrolled"
                  description="Students will appear here once enrolled by an admin."
                />
              ) : (
                <div className="space-y-3">
                  {enrollments.map((enrollment) => (
                    <div
                      key={enrollment.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div>
                        <p className="font-medium text-sm">{enrollment.student.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {enrollment.student.email}
                        </p>
                      </div>
                      {enrollment.expiresAt && (
                        <p className="text-xs text-muted-foreground">
                          Expires {format(enrollment.expiresAt, "MMM d, yyyy")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ── Homework by course (server component) ────────────────────────────────────

async function HomeworkByCourse({
  courseId,
  sessions,
}: {
  courseId: string;
  sessions: { id: string; title: string; scheduledStart: Date }[];
}) {
  const homework = await db.homework.findMany({
    where: { courseId },
    orderBy: { dueDate: "asc" },
    include: {
      session: { select: { title: true } },
      _count: { select: { submissions: true } },
      submissions: {
        include: {
          student: { select: { name: true, email: true } },
        },
        orderBy: { submittedAt: "desc" },
      },
    },
  });

  return (
    <div className="space-y-4">
      {sessions.map((session) => {
        const sessionHomework = homework.filter((h) => h.sessionId === session.id);
        return (
          <div key={session.id} className="rounded-lg border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{session.title}</p>
                <p className="text-xs text-muted-foreground">
                  {format(session.scheduledStart, "MMM d, yyyy")}
                </p>
              </div>
              <CreateHomeworkDialog
                sessionId={session.id}
                courseId={courseId}
                sessionTitle={session.title}
              />
            </div>

            {sessionHomework.length > 0 && (
              <div className="space-y-4 border-t pt-3">
                {sessionHomework.map((hw) => (
                  <div key={hw.id} className="space-y-3">
                    <div className="flex items-center justify-between rounded-md bg-muted/30 px-3 py-2">
                      <div>
                        <p className="text-sm font-medium">{hw.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Due {format(new Date(hw.dueDate), "MMM d, yyyy")} ·{" "}
                          {hw._count.submissions} submission
                          {hw._count.submissions !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    {/* Grading section */}
                    {hw.submissions.length > 0 && (
                      <div className="pl-3 border-l-2 border-muted">
                        <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                          <CheckSquare className="h-3 w-3" />
                          Submissions
                        </p>
                        <GradingPanel
                          submissions={hw.submissions.map((s) => ({
                            id: s.id,
                            student: s.student,
                            content: s.content,
                            fileUrl: s.fileUrl,
                            submittedAt: s.submittedAt,
                            grade: s.grade,
                            feedback: s.feedback,
                          }))}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
