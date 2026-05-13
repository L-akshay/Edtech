import { db } from "@/lib/db";
import { requireTeacher } from "@/lib/auth-helpers";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";

export default async function TeacherStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await requireTeacher();
  const userId = session.user.id;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";

  // Get all unique students enrolled in any of the teacher's courses
  const enrollments = await db.enrollment.findMany({
    where: {
      course: { teacherId: userId },
      status: "ACTIVE",
      student: q ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ]
      } : undefined
    },
    include: {
      student: { select: { id: true, name: true, email: true } },
      course: { select: { id: true, title: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  // Group by student
  const studentsMap = new Map();
  
  enrollments.forEach(enrollment => {
    const studentId = enrollment.student.id;
    if (!studentsMap.has(studentId)) {
      studentsMap.set(studentId, {
        id: studentId,
        name: enrollment.student.name,
        email: enrollment.student.email,
        courses: [],
        enrollmentDate: enrollment.createdAt
      });
    }
    studentsMap.get(studentId).courses.push(enrollment.course.title);
  });

  const students = Array.from(studentsMap.values());

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Students"
        description="View students currently enrolled in your active courses."
      />

      <div className="premium-surface flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="text-sm text-muted-foreground">
          {students.length} active {students.length === 1 ? "student" : "students"}
        </div>
        <form className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            name="q"
            defaultValue={q}
            placeholder="Search students..." 
            className="pl-8" 
          />
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm shadow-primary/5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Enrolled Courses</TableHead>
              <TableHead>Joined Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8">
                  <EmptyState
                    icon={<Users className="h-6 w-6" />}
                    title={q ? "No students found" : "No students enrolled"}
                    description={
                      q
                        ? "Try a different search term."
                        : "Active students assigned to your courses will appear here."
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {student.courses.map((courseTitle: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="font-normal text-xs">
                          {courseTitle}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>{new Date(student.enrollmentDate).toLocaleDateString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
