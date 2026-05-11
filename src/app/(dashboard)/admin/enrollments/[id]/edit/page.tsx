import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-helpers";
import { EditEnrollmentForm } from "@/components/admin/enrollments/EditEnrollmentForm";

function toDateInputValue(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : "";
}

export default async function EditEnrollmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const enrollment = await db.enrollment.findUnique({
    where: { id },
    include: {
      student: {
        select: {
          name: true,
          email: true,
        },
      },
      course: {
        select: {
          title: true,
          teacher: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  if (!enrollment) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Enrollment</h1>
        <p className="text-muted-foreground">
          Update access status, expiry, and admin notes.
        </p>
      </div>

      <EditEnrollmentForm
        enrollment={{
          id: enrollment.id,
          studentName: enrollment.student.name,
          studentEmail: enrollment.student.email,
          courseTitle: enrollment.course.title,
          teacherName: enrollment.course.teacher.name,
          status: enrollment.status,
          expiresAt: toDateInputValue(enrollment.expiresAt),
          notes: enrollment.notes || "",
        }}
      />
    </div>
  );
}
