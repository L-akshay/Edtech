import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { formatInTimezone, minutesUntil } from "@/lib/datetime";
import { plainTextExcerpt } from "@/lib/markdown";
import { getSafeUrl } from "@/lib/url-validation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { HomeworkSubmitForm } from "@/components/student/HomeworkSubmitForm";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Clock,
  FileText,
  Radio,
  Sparkles,
  Video,
} from "lucide-react";
import { format } from "date-fns";
import { SmartNotesViewer } from "@/components/smart-notes/SmartNotesViewer";
import { parseSmartNoteContent } from "@/lib/smart-notes";

function canJoinClass(status: string, start: Date, end: Date): boolean {
  if (status === "LIVE") return true;
  if (status !== "SCHEDULED") return false;
  return end.getTime() >= Date.now() && minutesUntil(start) <= 15;
}

function attendanceBadgeLabel(status: string, leftAt: Date | null): string {
  if (!leftAt) return "In class";
  if (status === "PRESENT") return "Attended";
  if (status === "LATE") return "Late";
  return "Absent";
}

export default async function StudentSessionDetailPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const authSession = await requireStudent();
  const studentId = authSession.user.id;
  const now = new Date();

  const [student, classSession] = await Promise.all([
    db.user.findUnique({
      where: { id: studentId },
      select: { timezone: true },
    }),
    db.classSession.findUnique({
      where: { id: sessionId },
      include: {
        course: {
          include: {
            teacher: { select: { name: true } },
            enrollments: {
              where: {
                studentId,
                status: "ACTIVE",
                OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
              },
            },
          },
        },
        attendance: {
          where: { studentId },
          select: {
            joinedAt: true,
            leftAt: true,
            durationMinutes: true,
            status: true,
          },
        },
        notes: {
          where: {
            OR: [{ visibility: "PUBLIC" }, { visibility: "COURSE" }],
          },
          include: { author: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
        smartNotes: {
          where: { status: "PUBLISHED" },
          orderBy: { updatedAt: "desc" },
          select: {
            id: true,
            title: true,
            generatedContentJson: true,
            editedContentJson: true,
            updatedAt: true,
          },
        },
        homework: {
          include: {
            submissions: {
              where: { studentId },
              select: {
                id: true,
                content: true,
                fileUrl: true,
                submittedAt: true,
                grade: true,
                feedback: true,
              },
            },
          },
        },
      },
    }),
  ]);

  if (!classSession) notFound();

  // Verify enrollment
  if (classSession.course.enrollments.length === 0) notFound();

  const timezone = student?.timezone || "Asia/Kolkata";
  const attendance = classSession.attendance[0];
  const canJoin = canJoinClass(
    classSession.status,
    classSession.scheduledStart,
    classSession.scheduledEnd
  );
  const isLive = classSession.status === "LIVE";
  const durationMinutes = Math.round(
    (classSession.scheduledEnd.getTime() - classSession.scheduledStart.getTime()) / 60000
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* Back */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/student/courses/${classSession.courseId}`}>
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to course
          </Link>
        </Button>
      </div>

      {/* Session header */}
      <div className={`rounded-xl border p-6 space-y-4 ${isLive ? "border-green-200 bg-green-50/30" : "bg-card"}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {isLive ? (
                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 gap-1">
                  <Radio className="w-3 h-3 animate-pulse" />
                  LIVE
                </Badge>
              ) : (
                <Badge variant="secondary">{classSession.status}</Badge>
              )}
              {attendance && (
                <Badge
                  className={
                    attendance.status === "PRESENT"
                      ? "bg-green-100 text-green-700 hover:bg-green-100 border-0"
                      : attendance.status === "LATE"
                        ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-0"
                        : "bg-muted text-muted-foreground border-0"
                  }
                >
                  {attendanceBadgeLabel(attendance.status, attendance.leftAt)}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{classSession.title}</h1>
            <p className="text-muted-foreground mt-1">
              {classSession.course.title} · {classSession.course.teacher.name}
            </p>
          </div>

          {canJoin && (
            <Button asChild className="btn-dark shrink-0">
              <Link href={`/classroom/${classSession.id}`}>
                <Video className="mr-2 h-4 w-4" />
                {isLive ? "Join Now" : "Enter Classroom"}
              </Link>
            </Button>
          )}
        </div>

        {/* Time info */}
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground border-t pt-4">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            {formatInTimezone(classSession.scheduledStart, timezone, "EEEE, MMMM d, yyyy")}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {formatInTimezone(classSession.scheduledStart, timezone, "h:mm a")} –{" "}
            {formatInTimezone(classSession.scheduledEnd, timezone, "h:mm a zzz")}
            {" "}({durationMinutes} min)
          </span>
          {attendance?.durationMinutes != null &&
            (attendance.status === "PRESENT" || attendance.status === "LATE") && (
            <span className="flex items-center gap-1.5 text-green-600 font-medium">
              <CheckCircle2 className="h-4 w-4" />
              You attended {attendance.durationMinutes} min
            </span>
          )}
        </div>
      </div>

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Session Notes</CardTitle>
        </CardHeader>
        <CardContent>
          {classSession.notes.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-4 w-4" />}
              title="No notes for this session"
              description="Your teacher hasn't shared any notes yet."
              className="min-h-[120px]"
            />
          ) : (
            <div className="space-y-3">
              {classSession.notes.map((note) => {
                const safeFileUrl = getSafeUrl(note.fileUrl);

                return (
                <div key={note.id} className="rounded-lg border p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-sm">{note.title}</p>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {note.visibility.toLowerCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {plainTextExcerpt(note.content, 250)}
                  </p>
                  {safeFileUrl ? (
                    <Button asChild size="sm" variant="outline">
                      <a href={safeFileUrl} target="_blank" rel="noreferrer">
                        Open Attachment
                      </a>
                    </Button>
                  ) : note.fileUrl ? (
                    <p className="text-xs text-muted-foreground">
                      Attachment link unavailable.
                    </p>
                  ) : null}
                </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-primary">
            Smart Notes
          </h2>
          <p className="text-sm text-muted-foreground">
            AI-assisted revision material reviewed by your teacher.
          </p>
        </div>
        {classSession.smartNotes.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-4 w-4" />}
            title="No Smart Notes yet"
            description="Your teacher will publish AI-assisted revision notes after reviewing this session."
            className="min-h-[140px]"
          />
        ) : (
          <div className="space-y-5">
            {classSession.smartNotes.map((note) => (
              <SmartNotesViewer
                key={note.id}
                title={note.title}
                sessionTitle={classSession.title}
                updatedAt={note.updatedAt}
                content={parseSmartNoteContent(
                  note.editedContentJson ?? note.generatedContentJson
                )}
                compact
              />
            ))}
          </div>
        )}
      </div>

      {/* Homework */}
      {classSession.homework.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Homework</h2>
          {classSession.homework.map((hw) => {
            const submission = hw.submissions[0];
            const isPastDue = now > new Date(hw.dueDate);
            const safeSubmissionFileUrl = getSafeUrl(submission?.fileUrl);

            return (
              <Card key={hw.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{hw.title}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Due {format(new Date(hw.dueDate), "MMM d, yyyy")}
                      </p>
                    </div>
                    {submission?.grade && (
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
                        Graded: {submission.grade}
                      </Badge>
                    )}
                    {submission && !submission.grade && (
                      <Badge variant="secondary">Submitted</Badge>
                    )}
                    {!submission && isPastDue && (
                      <Badge variant="outline" className="text-muted-foreground">Missed</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{hw.description}</p>

                  {submission?.feedback && (
                    <div className="rounded-lg bg-muted/40 border p-3 space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Teacher Feedback
                      </p>
                      <p className="text-sm">{submission.feedback}</p>
                    </div>
                  )}

                  {submission && (
                    <div className="rounded-lg bg-muted/20 border p-3 space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Your Submission
                      </p>
                      <p className="text-sm whitespace-pre-wrap">{submission.content}</p>
                      {safeSubmissionFileUrl ? (
                        <a
                          href={safeSubmissionFileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-primary underline"
                        >
                          View attachment
                        </a>
                      ) : submission.fileUrl ? (
                        <p className="text-xs text-muted-foreground">
                          Attachment link unavailable.
                        </p>
                      ) : null}
                    </div>
                  )}

                  {(!isPastDue || submission) && (
                    <HomeworkSubmitForm
                      homeworkId={hw.id}
                      dueDate={hw.dueDate.toISOString()}
                      existingContent={submission?.content}
                      existingFileUrl={safeSubmissionFileUrl ?? ""}
                    />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
