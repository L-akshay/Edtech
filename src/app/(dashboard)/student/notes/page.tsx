import { FileText } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import { formatInTimezone } from "@/lib/datetime";
import { plainTextExcerpt } from "@/lib/markdown";
import { getSafeUrl } from "@/lib/url-validation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
      ...(selectedCourseId === "all" ? {} : { courseId: selectedCourseId }),
      OR: [
        { visibility: "PUBLIC" },
        { visibility: "COURSE", courseId: { in: enrolledCourseIds } },
        { visibility: "PRIVATE", authorId: studentId },
      ],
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
          <p className="text-muted-foreground">
            Shared lesson notes and public course resources.
          </p>
        </div>

        <form className="flex flex-col gap-2 sm:flex-row sm:items-center">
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

      {notes.length === 0 ? (
        <Card>
          <CardContent className="flex min-h-[240px] flex-col items-center justify-center gap-4 text-center">
            <FileText className="h-10 w-10 text-muted-foreground" />
            <div>
              <p className="font-medium">No notes available yet.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Notes shared by your teacher will appear here.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {notes.map((note) => {
            const safeFileUrl = getSafeUrl(note.fileUrl);

            return (
            <Card key={note.id}>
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
