import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireFreshUser } from "@/lib/auth-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, Users } from "lucide-react";
import { format } from "date-fns";

export default async function SessionAttendancePage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const authSession = await requireFreshUser();
  const userId = authSession.user.id;
  const role = authSession.user.role;

  const classSession = await db.classSession.findUnique({
    where: { id: sessionId },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          teacherId: true,
          enrollments: {
            where: { status: "ACTIVE" },
            include: {
              student: { select: { id: true, name: true, email: true } },
            },
          },
        },
      },
      attendance: {
        include: {
          student: { select: { id: true, name: true, email: true } },
        },
        orderBy: { joinedAt: "asc" },
      },
    },
  });

  if (!classSession) notFound();

  const isTeacher = classSession.course.teacherId === userId;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  if (!isTeacher && !isAdmin) notFound();

  // Build a full roster: enrolled students + attendance data
  const attendanceMap = new Map(
    classSession.attendance.map((a) => [a.studentId, a])
  );

  const roster = classSession.course.enrollments.map((enrollment) => {
    const record = attendanceMap.get(enrollment.student.id);
    return {
      student: enrollment.student,
      record: record ?? null,
    };
  });

  // Also include any attendance records for students not currently enrolled
  // (e.g. enrollment expired after the class)
  classSession.attendance.forEach((a) => {
    const alreadyInRoster = roster.some((r) => r.student.id === a.studentId);
    if (!alreadyInRoster) {
      roster.push({ student: a.student, record: a });
    }
  });

  const presentCount = classSession.attendance.filter(
    (a) => a.status === "PRESENT"
  ).length;
  const lateCount = classSession.attendance.filter(
    (a) => a.status === "LATE"
  ).length;
  const absentCount =
    roster.filter((entry) => !entry.record).length +
    classSession.attendance.filter((a) => a.status === "ABSENT" && a.leftAt)
      .length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/teacher/sessions">
            <ChevronLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {classSession.title}
          </h1>
          <p className="text-muted-foreground text-sm">
            {classSession.course.title} ·{" "}
            {format(classSession.scheduledStart, "EEEE, MMMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Enrolled" value={roster.length} icon="👥" />
        <StatCard label="Present" value={presentCount} icon="✅" />
        <StatCard label="Late" value={lateCount} icon="⏰" />
        <StatCard label="Absent" value={absentCount} icon="❌" />
      </div>

      {/* Attendance table */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Users className="h-5 w-5 text-muted-foreground" />
          <CardTitle>Attendance Register</CardTitle>
        </CardHeader>
        <CardContent>
          {roster.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground text-sm">
              No students enrolled in this course.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined At</TableHead>
                  <TableHead>Left At</TableHead>
                  <TableHead>Duration</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roster.map(({ student, record }) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {student.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {record ? (
                        <AttendanceBadge
                          status={record.status}
                          leftAt={record.leftAt}
                        />
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">
                          Absent
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {record
                        ? format(record.joinedAt, "h:mm:ss a")
                        : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {record?.leftAt
                        ? format(record.leftAt, "h:mm:ss a")
                        : record
                          ? "Still in class"
                          : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {record?.durationMinutes != null
                        ? `${record.durationMinutes} min`
                        : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-4 text-center space-y-1">
      <p className="text-2xl">{icon}</p>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function AttendanceBadge({
  status,
  leftAt,
}: {
  status: string;
  leftAt: Date | null;
}) {
  if (!leftAt) {
    return <Badge variant="secondary">Joined</Badge>;
  }

  if (status === "PRESENT") {
    return (
      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
        Present
      </Badge>
    );
  }
  if (status === "LATE") {
    return (
      <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-0">
        Late
      </Badge>
    );
  }
  return <Badge variant="outline">Absent</Badge>;
}
