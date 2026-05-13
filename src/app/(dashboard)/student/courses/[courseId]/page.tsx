import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Radio,
  Sparkles,
  Video,
} from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireEnrollment } from "@/lib/auth-helpers";
import { formatInTimezone, minutesUntil } from "@/lib/datetime";
import { markdownToHtml, plainTextExcerpt } from "@/lib/markdown";
import { getSafeUrl } from "@/lib/url-validation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { HomeworkSubmitForm } from "@/components/student/HomeworkSubmitForm";
import { format } from "date-fns";
import { SmartNotesViewer } from "@/components/smart-notes/SmartNotesViewer";
import { parseSmartNoteContent } from "@/lib/smart-notes";

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function canJoinClass(status: string, start: Date, end: Date): boolean {
  if (status === "LIVE") return true;
  if (status !== "SCHEDULED") return false;
  return end.getTime() >= Date.now() && minutesUntil(start) <= 15;
}

function isCountedAttendance(status?: string): boolean {
  return status === "PRESENT" || status === "LATE";
}

function getAttendanceLabel(status: string | undefined, scheduledEnd: Date): string {
  if (status === "PRESENT") return "Attended";
  if (status === "LATE") return "Late";
  return scheduledEnd.getTime() < Date.now() ? "Missed" : "Pending";
}

function AttendancePct({ attended, total }: { attended: number; total: number }) {
  if (total === 0) return <span className="text-muted-foreground text-sm">No sessions yet</span>;
  const pct = Math.round((attended / total) * 100);
  const color = pct >= 80 ? "text-green-600" : pct >= 60 ? "text-yellow-600" : "text-red-600";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${pct >= 80 ? "bg-green-500" : pct >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-sm font-semibold tabular-nums ${color}`}>{pct}%</span>
    </div>
  );
}

export default async function StudentCourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { courseId } = await params;
  const tabParams = await searchParams;
  const requestedTab = typeof tabParams.tab === "string" ? tabParams.tab : "";
  const initialTab = ["sessions", "homework", "notes", "smart-notes", "about"].includes(
    requestedTab
  )
    ? requestedTab
    : "sessions";
  const enrollment = await requireEnrollment(courseId);
  const studentId = enrollment.studentId;

  const [student, sessions, notes, homework, smartNotes] = await Promise.all([
    db.user.findUnique({
      where: { id: studentId },
      select: { timezone: true },
    }),
    db.classSession.findMany({
      where: { courseId },
      orderBy: { scheduledStart: "asc" },
      include: {
        attendance: {
          where: { studentId },
          select: { id: true, joinedAt: true, durationMinutes: true, status: true },
        },
      },
    }),
    db.note.findMany({
      where: {
        courseId,
        OR: [
          { visibility: "PUBLIC" },
          { visibility: "COURSE" },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { name: true } },
        session: { select: { title: true } },
      },
    }),
    db.homework.findMany({
      where: { courseId },
      orderBy: { dueDate: "asc" },
      include: {
        session: { select: { title: true } },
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
    }),
    db.smartNote.findMany({
      where: { courseId, status: "PUBLISHED" },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        generatedContentJson: true,
        editedContentJson: true,
        updatedAt: true,
        session: { select: { title: true } },
      },
    }),
  ]);

  const timezone = student?.timezone || "Asia/Kolkata";
  const now = new Date();

  const upcomingSessions = sessions.filter(
    (s) => s.scheduledEnd.getTime() >= now.getTime() || s.status === "LIVE"
  );
  const completedSessions = sessions.filter(
    (s) => s.scheduledEnd.getTime() < now.getTime() && s.status !== "LIVE"
  );
  const attendedSessions = sessions.filter((s) =>
    isCountedAttendance(s.attendance[0]?.status)
  );
  const nextSession = upcomingSessions[0];
  const descriptionHtml = await markdownToHtml(enrollment.course.description);

  const pendingHomework = homework.filter(
    (h) => !h.submissions.length && new Date(h.dueDate) >= now
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* ── Course hero ──────────────────────────────────────────────────── */}
      <div className="rounded-xl border bg-card p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <Badge variant="secondary">{enrollment.course.type}</Badge>
              <Badge variant="outline">{formatLabel(enrollment.course.level)}</Badge>
              <Badge
                variant={enrollment.status === "ACTIVE" ? "default" : "secondary"}
              >
                {formatLabel(enrollment.status)}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {enrollment.course.title}
            </h1>
            <p className="mt-1 text-muted-foreground">
              with {enrollment.course.teacher.name}
            </p>
          </div>

          {nextSession && canJoinClass(nextSession.status, nextSession.scheduledStart, nextSession.scheduledEnd) && (
            <Button asChild className="btn-dark shrink-0">
              <Link href={`/classroom/${nextSession.id}`}>
                {nextSession.status === "LIVE" ? (
                  <>
                    <Radio className="mr-2 h-4 w-4 animate-pulse" />
                    Join Live Class
                  </>
                ) : (
                  <>
                    <Video className="mr-2 h-4 w-4" />
                    Waiting Room
                  </>
                )}
              </Link>
            </Button>
          )}
        </div>

        {/* Progress row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2 border-t">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Sessions</p>
            <p className="text-xl font-bold">{sessions.length}</p>
            <p className="text-xs text-muted-foreground">{upcomingSessions.length} upcoming</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Attended</p>
            <p className="text-xl font-bold">{attendedSessions.length}</p>
            <p className="text-xs text-muted-foreground">of {completedSessions.length} past</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Attendance</p>
            <AttendancePct
              attended={attendedSessions.length}
              total={completedSessions.length}
            />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Assignments</p>
            <p className="text-xl font-bold">{pendingHomework.length}</p>
            <p className="text-xs text-muted-foreground">pending</p>
          </div>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <Tabs defaultValue={initialTab} className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-2xl bg-white/80 p-2 sm:grid-cols-5">
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="homework">
            Assignments
            {pendingHomework.length > 0 && (
              <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                {pendingHomework.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="smart-notes">
            <Sparkles className="h-4 w-4" />
            Smart Notes
          </TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        {/* ── Sessions tab ─────────────────────────────────────────────── */}
        <TabsContent value="sessions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Class Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <EmptyState
                  icon={<CalendarDays className="h-5 w-5" />}
                  title="No sessions scheduled yet"
                  description="Your teacher will schedule sessions soon."
                />
              ) : (
                <div className="space-y-3">
                  {sessions.map((classSession) => {
                    const attendanceLabel = getAttendanceLabel(
                      classSession.attendance[0]?.status,
                      classSession.scheduledEnd
                    );
                    const isUpcoming = classSession.scheduledEnd.getTime() >= now.getTime() || classSession.status === "LIVE";
                    const canJoin = canJoinClass(
                      classSession.status,
                      classSession.scheduledStart,
                      classSession.scheduledEnd
                    );
                    const isLive = classSession.status === "LIVE";

                    return (
                      <div
                        key={classSession.id}
                        className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${isLive ? "border-green-200 bg-green-50/50" : ""}`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">{classSession.title}</p>
                            {isLive && (
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 gap-1">
                                <Radio className="w-3 h-3 animate-pulse" />
                                LIVE
                              </Badge>
                            )}
                            {!isLive && (
                              <Badge variant="secondary">{formatLabel(classSession.status)}</Badge>
                            )}
                            {!isUpcoming && (
                              <Badge
                                variant={attendanceLabel === "Attended" ? "default" : "outline"}
                                className={attendanceLabel === "Missed" ? "text-muted-foreground" : ""}
                              >
                                {attendanceLabel}
                              </Badge>
                            )}
                          </div>
                          <p className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="h-3.5 w-3.5" />
                              {formatInTimezone(classSession.scheduledStart, timezone, "EEE, MMM d, yyyy")}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {formatInTimezone(classSession.scheduledStart, timezone, "h:mm a zzz")}
                            </span>
                            {isCountedAttendance(classSession.attendance[0]?.status) &&
                              classSession.attendance[0]?.durationMinutes != null && (
                              <span className="inline-flex items-center gap-1 text-green-600">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {classSession.attendance[0].durationMinutes} min attended
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="shrink-0">
                          {classSession.status === "CANCELLED" && (
                            <Badge variant="outline" className="text-muted-foreground">Cancelled</Badge>
                          )}
                          {classSession.status === "COMPLETED" && (
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/student/sessions/${classSession.id}`}>
                                View Details
                              </Link>
                            </Button>
                          )}
                          {isUpcoming && canJoin && (
                            <Button asChild size="sm" className="btn-dark">
                              <Link href={`/classroom/${classSession.id}`}>
                                <Video className="mr-2 h-4 w-4" />
                                {isLive ? "Join Now" : "Waiting Room"}
                              </Link>
                            </Button>
                          )}
                          {isUpcoming && !canJoin && classSession.status !== "CANCELLED" && (
                            <Button disabled size="sm" variant="outline">Scheduled</Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Homework tab ─────────────────────────────────────────────── */}
        <TabsContent value="homework" className="mt-6 space-y-4">
          {homework.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No assignments yet"
              description="No assignments yet for this course."
            />
          ) : (
            homework.map((hw) => {
              const submission = hw.submissions[0];
              const isPastDue = new Date() > new Date(hw.dueDate);
              const isGraded = !!submission?.grade;
              const safeSubmissionFileUrl = getSafeUrl(submission?.fileUrl);

              return (
                <Card key={hw.id}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">{hw.title}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {hw.session?.title ?? "Course assignment"} - Due{" "}
                          {format(new Date(hw.dueDate), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {isGraded && (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
                            Graded: {submission.grade}
                          </Badge>
                        )}
                        {submission && !isGraded && (
                          <Badge variant="secondary">Submitted</Badge>
                        )}
                        {!submission && isPastDue && (
                          <Badge variant="outline" className="text-muted-foreground">Missed</Badge>
                        )}
                        {!submission && !isPastDue && (
                          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-0">
                            Pending
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {plainTextExcerpt(hw.description, 300)}
                    </p>

                    {/* Teacher feedback */}
                    {submission?.feedback && (
                      <div className="rounded-lg bg-muted/40 border p-3 space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Teacher Feedback
                        </p>
                        <p className="text-sm">{submission.feedback}</p>
                      </div>
                    )}

                    {/* Existing submission */}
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

                    {/* Submit / update form */}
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
            })
          )}
        </TabsContent>

        {/* ── Notes tab ────────────────────────────────────────────────── */}
        <TabsContent value="notes" className="mt-6">
          {notes.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No notes yet"
              description="Your teacher has not shared notes for this course yet."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {notes.map((note) => {
                const safeFileUrl = getSafeUrl(note.fileUrl);

                return (
                <Card key={note.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-base">{note.title}</CardTitle>
                        {note.session && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {note.session.title}
                          </p>
                        )}
                      </div>
                      <Badge variant="secondary">{formatLabel(note.visibility)}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {plainTextExcerpt(note.content, 200)}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                      <span>By {note.author.name}</span>
                      <span>{format(note.createdAt, "MMM d, yyyy")}</span>
                    </div>
                    {safeFileUrl ? (
                      <Button asChild size="sm" variant="outline" className="w-full">
                        <a href={safeFileUrl} target="_blank" rel="noreferrer">
                          Open Attachment
                        </a>
                      </Button>
                    ) : note.fileUrl ? (
                      <p className="text-xs text-muted-foreground">
                        Attachment link unavailable.
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── About tab ────────────────────────────────────────────────── */}
        <TabsContent value="smart-notes" className="mt-6">
          {smartNotes.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-5 w-5" />}
              title="No Smart Notes yet"
              description="Your teacher will publish AI-assisted revision notes after reviewing the session material."
            />
          ) : (
            <div className="space-y-5">
              {smartNotes.map((note) => (
                <SmartNotesViewer
                  key={note.id}
                  title={note.title}
                  sessionTitle={note.session?.title ?? null}
                  updatedAt={note.updatedAt}
                  content={parseSmartNoteContent(
                    note.editedContentJson ?? note.generatedContentJson
                  )}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="about" className="mt-6">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <Card>
              <CardHeader>
                <CardTitle>Course Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="prose prose-sm max-w-none text-muted-foreground [&_a]:font-medium [&_a]:underline [&_h2]:text-xl [&_h2]:text-foreground [&_h3]:text-lg [&_h3]:text-foreground [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc leading-7"
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Teacher</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage
                      src={enrollment.course.teacher.avatar || ""}
                      alt={enrollment.course.teacher.name}
                    />
                    <AvatarFallback>
                      {enrollment.course.teacher.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{enrollment.course.teacher.name}</p>
                    <p className="text-sm text-muted-foreground">QuranLearn instructor</p>
                  </div>
                </div>

                <div className="space-y-2 rounded-lg bg-muted/40 p-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CalendarDays className="h-4 w-4" />
                    <span>{upcomingSessions.length} upcoming sessions</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{attendedSessions.length} sessions attended</span>
                  </div>
                </div>

                {enrollment.expiresAt && (
                  <p className="text-xs text-muted-foreground">
                    Access expires:{" "}
                    {format(enrollment.expiresAt, "MMMM d, yyyy")}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
