import { db } from "@/lib/db";
import { requireTeacher } from "@/lib/auth-helpers";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">My Students</h1>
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

      <div className="rounded-md border bg-card">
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
                <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                  {q ? "No students found matching your search." : "You don't have any students enrolled yet."}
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
