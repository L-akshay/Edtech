import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-helpers";
import { CreateEnrollmentForm } from "@/components/admin/enrollments/CreateEnrollmentForm";

export default async function NewEnrollmentPage() {
  await requireAdmin();

  const [students, courses] = await Promise.all([
    db.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
      },
    }),
    db.course.findMany({
      orderBy: { title: "asc" },
      where: {
        teacher: {
          role: "TEACHER",
        },
      },
      select: {
        id: true,
        title: true,
        teacher: {
          select: {
            name: true,
          },
        },
      },
    }),
  ]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create Enrollment</h1>
        <p className="text-muted-foreground">
          Assign a student to an existing teacher-led course.
        </p>
      </div>

      <CreateEnrollmentForm
        students={students.map((student) => ({
          id: student.id,
          label: `${student.name} (${student.email})`,
        }))}
        courses={courses.map((course) => ({
          id: course.id,
          label: `${course.title} - ${course.teacher.name}`,
        }))}
      />
    </div>
  );
}
