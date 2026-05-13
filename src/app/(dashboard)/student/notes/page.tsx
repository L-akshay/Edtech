import Link from "next/link";
import { FileText, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { formatInTimezone } from "@/lib/datetime";
import { plainTextExcerpt } from "@/lib/markdown";
import { getSafeUrl } from "@/lib/url-validation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

export default async function StudentNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await requireStudent();
  const studentId = session.user.id;
  const now = new Date();
  const params = await searchParams;
  const rawCourseId =
    typeof params.courseId === "string" ? params.courseId : "all";

  const [student, enrollments] = await Promise.all([
    db.user.findUnique({
      where: { id: studentId },
      select: { timezone: true },
    }),
    db.enrollment.findMany({
      where: {
        studentId,
        status: "ACTIVE",
        OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
      },
      orderBy: { createdAt: "desc" },
      include: {
        course: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    }),
  ]);

  const timezone = student?.timezone || "Asia/Kolkata";
  const enrolledCourseIds = enrollments.map((enrollment) => enrollment.courseId);
  const selectedCourseId = enrolledCourseIds.includes(rawCourseId)
    ? rawCourseId
    : "all";

  const notes = await db.note.findMany({
    where: {
      courseId:
        selectedCourseId === "all"
          ? { in: enrolledCourseIds }
          : selectedCourseId,
      visibility: { in: ["PUBLIC", "COURSE"] },
    },
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: { name: true },
      },
      course: {
        select: {
          id: true,
          title: true,
        },
      },
      session: {
        select: {
          title: true,
        },
      },
    },
  });

  const smartNotes = await db.smartNote.findMany({
    where: {
      courseId:
        selectedCourseId === "all"
          ? { in: enrolledCourseIds }
          : selectedCourseId,
      status: "PUBLISHED",
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      course: { select: { id: true, title: true } },
      session: { select: { title: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notes"
        description="Shared lesson notes and public course resources."
      />

      <div className="premium-surface rounded-2xl p-4">
        <form className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <label
            htmlFor="courseId"
            className="text-sm font-medium text-muted-foreground"
          >
            Course
          </label>
          <select
            id="courseId"
            name="courseId"
            defaultValue={selectedCourseId}
            className="h-9 rounded-md border bg-background px-3 text-sm shadow-xs"
          >
            <option value="all">All courses</option>
            {enrollments.map((enrollment) => (
              <option key={enrollment.courseId} value={enrollment.courseId}>
                {enrollment.course.title}
              </option>
            ))}
          </select>
          <Button type="submit" size="sm" variant="outline">
            Filter
          </Button>
        </form>
      </div>

      {smartNotes.length > 0 && (
        <section className="space-y-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-primary">
              Smart Notes
            </h2>
            <p className="text-sm text-muted-foreground">
              AI-assisted revision notes reviewed and published by your teacher.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {smartNotes.map((note) => (
              <Card key={note.id} className="hover-lift border-primary/10">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle>{note.title}</CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {note.course.title}
                        {note.session ? ` - ${note.session.title}` : ""}
                      </p>
                    </div>
                    <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                      Reviewed
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-6 text-muted-foreground">
                    Smart Notes - Reviewed by Teacher. Open the course to study
                    the summary, flashcards, quiz, and revision sheet.
                  </p>
                  <Button asChild size="sm">
                    <Link href={`/student/courses/${note.course.id}?tab=smart-notes`}>
                      <Sparkles className="h-4 w-4" />
                      Study Smart Notes
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {notes.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No notes available yet"
          description="Notes shared by your teacher will appear here after class."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {notes.map((note) => {
            const safeFileUrl = getSafeUrl(note.fileUrl);

            return (
            <Card key={note.id} className="hover-lift">
              <CardHeader className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>{note.title}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {note.course?.title || "General note"}
                    </p>
                  </div>
                  <Badge variant="secondary">{formatLabel(note.visibility)}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">
                  {plainTextExcerpt(note.content, 180)}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
                  <span>
                    Shared by {note.author.name} on{" "}
                    {formatInTimezone(note.createdAt, timezone, "MMM d, yyyy")}
                  </span>
                  {note.session ? <span>{note.session.title}</span> : null}
                </div>
                {safeFileUrl ? (
                  <Button asChild size="sm" variant="outline">
                    <a href={safeFileUrl} target="_blank" rel="noreferrer">
                      Open attachment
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
    </div>
  );
}
