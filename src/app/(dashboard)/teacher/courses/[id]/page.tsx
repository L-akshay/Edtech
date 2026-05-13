import { format } from "date-fns";
import {
  BookOpen,
  CalendarCheck,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Sparkles,
  Users,
} from "lucide-react";

import { requireCourseOwnership } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { plainTextExcerpt } from "@/lib/markdown";
import { parseSmartNoteContent } from "@/lib/smart-notes";
import { EditCourseForm } from "@/components/teacher/courses/EditCourseForm";
import { CreateHomeworkDialog } from "@/components/teacher/homework/CreateHomeworkDialog";
import { GradingPanel } from "@/components/teacher/homework/GradingPanel";
import { CreateNoteDialog } from "@/components/teacher/notes/CreateNoteDialog";
import { SessionList } from "@/components/teacher/sessions/SessionList";
import {
  SmartNotesEditor,
  type SmartNoteEditorItem,
} from "@/components/smart-notes/SmartNotesEditor";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type CourseSessionOption = {
  id: string;
  title: string;
  courseId: string;
  scheduledStart: string;
};

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedTab =
    typeof resolvedSearchParams.tab === "string"
      ? resolvedSearchParams.tab
      : "overview";
  const initialTab = [
    "overview",
    "sessions",
    "assignments",
    "notes",
    "smart-notes",
    "students",
    "attendance",
  ].includes(requestedTab)
    ? requestedTab
    : "overview";
  const course = await requireCourseOwnership(id);

  const [
    courseDetails,
    notes,
    sessions,
    enrollments,
    smartNotes,
    attendanceRecords,
  ] = await Promise.all([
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
        session: { select: { id: true, title: true, scheduledStart: true } },
      },
    }),
    db.classSession.findMany({
      where: { courseId: id },
      orderBy: { scheduledStart: "asc" },
      select: { id: true, title: true, courseId: true, scheduledStart: true },
    }),
    db.enrollment.findMany({
      where: { courseId: id, status: "ACTIVE" },
      include: {
        student: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.smartNote.findMany({
      where: { courseId: id },
      orderBy: { updatedAt: "desc" },
      include: {
        session: { select: { id: true, title: true } },
      },
    }),
    db.attendance.findMany({
      where: { session: { courseId: id } },
      orderBy: { joinedAt: "desc" },
      take: 50,
      include: {
        student: { select: { name: true, email: true } },
        session: { select: { title: true, scheduledStart: true } },
      },
    }),
  ]);

  if (!courseDetails) return null;

  const sessionOptions: CourseSessionOption[] = sessions.map((session) => ({
    id: session.id,
    title: session.title,
    courseId: session.courseId,
    scheduledStart: session.scheduledStart.toISOString(),
  }));

  const smartNoteItems: SmartNoteEditorItem[] = smartNotes.map((note) => ({
    id: note.id,
    title: note.title,
    status: note.status,
    sourceText: note.sourceText,
    content: parseSmartNoteContent(
      note.editedContentJson ?? note.generatedContentJson
    ),
    sessionId: note.sessionId,
    sessionTitle: note.session?.title ?? null,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={course.title}
        description="Manage this course workspace: sessions, assignments, notes, students, and attendance."
      />

      <Tabs defaultValue={initialTab} className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-2xl bg-white/80 p-2 sm:grid-cols-3 lg:grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="smart-notes">
            <Sparkles className="h-4 w-4" />
            Smart
          </TabsTrigger>
          <TabsTrigger value="students">
            Students ({courseDetails._count.enrollments})
          </TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <EditCourseForm course={courseDetails} />
        </TabsContent>

        <TabsContent value="sessions" className="mt-6">
          <SessionList courseId={course.id} />
        </TabsContent>

        <TabsContent value="assignments" className="mt-6">
          <HomeworkByCourse
            courseId={id}
            courseTitle={course.title}
            sessions={sessionOptions}
          />
        </TabsContent>

        <TabsContent value="notes" className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-serif text-2xl font-bold text-primary">
                Notes & Resources
              </h3>
              <p className="text-sm text-muted-foreground">
                Course-level notes can also be tied to a specific session.
              </p>
            </div>
            <CreateNoteDialog
              courseId={id}
              courseTitle={course.title}
              sessions={sessionOptions}
              triggerLabel="Add Note"
            />
          </div>

          {notes.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No notes yet"
              description="No notes yet. Add notes or resources for this course."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="hover-lift space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm shadow-primary/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-primary">{note.title}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge variant="secondary">
                          {note.visibility.toLowerCase()}
                        </Badge>
                        <Badge variant="outline">
                          {note.session
                            ? `Session: ${note.session.title}`
                            : "Course-level"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {note.content
                      ? plainTextExcerpt(note.content, 170)
                      : "Resource link attached."}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                    <span>By {note.author.name}</span>
                    <span>{format(note.createdAt, "MMM d, yyyy")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="smart-notes" className="mt-6">
          <SmartNotesEditor
            courseId={id}
            courseTitle={course.title}
            sessions={sessionOptions}
            initialSmartNotes={smartNoteItems}
          />
        </TabsContent>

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
                      className="flex flex-col gap-2 rounded-2xl border border-border/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium text-sm">
                          {enrollment.student.name}
                        </p>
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

        <TabsContent value="attendance" className="mt-6">
          <AttendanceByCourse
            attendanceRecords={attendanceRecords}
            totalSessions={sessions.length}
            totalStudents={enrollments.length}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

async function HomeworkByCourse({
  courseId,
  courseTitle,
  sessions,
}: {
  courseId: string;
  courseTitle: string;
  sessions: CourseSessionOption[];
}) {
  const homework = await db.homework.findMany({
    where: { courseId },
    orderBy: { dueDate: "asc" },
    include: {
      session: { select: { id: true, title: true, scheduledStart: true } },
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-serif text-2xl font-bold text-primary">
            Assignments
          </h3>
          <p className="text-sm text-muted-foreground">
            Create assignments for the full course or attach them to a session.
          </p>
        </div>
        <CreateHomeworkDialog
          courseId={courseId}
          courseTitle={courseTitle}
          sessions={sessions}
          triggerLabel="Create Assignment"
        />
      </div>

      {homework.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-5 w-5" />}
          title="No assignments yet"
          description="No assignments yet. Create the first assignment for this course."
        />
      ) : (
        <div className="space-y-4">
          {homework.map((hw) => (
            <div
              key={hw.id}
              className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm shadow-primary/5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-primary">{hw.title}</p>
                    <Badge variant="outline">
                      {hw.session ? hw.session.title : "Course-level"}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {plainTextExcerpt(hw.description, 220)}
                  </p>
                </div>
                <div className="shrink-0 text-sm text-muted-foreground">
                  Due {format(new Date(hw.dueDate), "MMM d, yyyy")}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t pt-3 text-xs text-muted-foreground">
                <Badge variant="secondary">
                  {hw._count.submissions} submission
                  {hw._count.submissions === 1 ? "" : "s"}
                </Badge>
                {hw.session?.scheduledStart && (
                  <Badge variant="outline">
                    Session date {format(hw.session.scheduledStart, "MMM d")}
                  </Badge>
                )}
              </div>

              {hw.submissions.length > 0 && (
                <div className="border-l-2 border-accent/35 pl-3">
                  <p className="mb-2 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <CheckSquare className="h-3 w-3" />
                    Submissions
                  </p>
                  <GradingPanel
                    submissions={hw.submissions.map((submission) => ({
                      id: submission.id,
                      student: submission.student,
                      content: submission.content,
                      fileUrl: submission.fileUrl,
                      submittedAt: submission.submittedAt,
                      grade: submission.grade,
                      feedback: submission.feedback,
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
}

function AttendanceByCourse({
  attendanceRecords,
  totalSessions,
  totalStudents,
}: {
  attendanceRecords: Array<{
    id: string;
    joinedAt: Date;
    leftAt: Date | null;
    durationMinutes: number | null;
    status: string;
    student: { name: string; email: string };
    session: { title: string; scheduledStart: Date };
  }>;
  totalSessions: number;
  totalStudents: number;
}) {
  const countedAttendance = attendanceRecords.filter((record) =>
    ["PRESENT", "LATE"].includes(record.status)
  ).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <BookOpen className="h-4 w-4 text-accent" />
              Sessions
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-primary">
            {totalSessions}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-accent" />
              Active Students
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-primary">
            {totalStudents}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <CalendarCheck className="h-4 w-4 text-accent" />
              Attendance Records
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-primary">
            {countedAttendance}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          {attendanceRecords.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck className="h-5 w-5" />}
              title="No attendance records yet"
              description="Attendance for this course will appear after students join live sessions."
            />
          ) : (
            <div className="space-y-3">
              {attendanceRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex flex-col gap-2 rounded-2xl border border-border/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm">{record.student.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {record.session.title} -{" "}
                      {format(record.session.scheduledStart, "MMM d, yyyy")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{record.status.toLowerCase()}</Badge>
                    {record.durationMinutes ? (
                      <Badge variant="outline">
                        {record.durationMinutes} min
                      </Badge>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
