"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createEnrollment } from "@/app/(dashboard)/admin/enrollments/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Option = {
  id: string;
  label: string;
};

type CreateEnrollmentFormProps = {
  students: Option[];
  courses: Option[];
};

export function CreateEnrollmentForm({
  students,
  courses,
}: CreateEnrollmentFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [studentId, setStudentId] = useState(students[0]?.id || "");
  const [courseId, setCourseId] = useState(courses[0]?.id || "");
  const [status, setStatus] = useState("ACTIVE");
  const [expiresAt, setExpiresAt] = useState("");
  const [notes, setNotes] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await createEnrollment({
        studentId,
        courseId,
        status,
        expiresAt,
        notes,
      });

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      toast.success("Enrollment created.");
      router.push("/admin/enrollments");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="studentId" className="text-sm font-medium">
                Student
              </label>
              <select
                id="studentId"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
                disabled={pending || students.length === 0}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm shadow-xs"
                required
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="courseId" className="text-sm font-medium">
                Course
              </label>
              <select
                id="courseId"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                disabled={pending || courses.length === 0}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm shadow-xs"
                required
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium">
                Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                disabled={pending}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm shadow-xs"
              >
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="expiresAt" className="text-sm font-medium">
                Expires At
              </label>
              <Input
                id="expiresAt"
                type="date"
                value={expiresAt}
                onChange={(event) => setExpiresAt(event.target.value)}
                disabled={pending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium">
              Admin Notes
            </label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              disabled={pending}
              className="min-h-24"
            />
          </div>

          <div className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/enrollments")}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="btn-dark"
              disabled={pending || !studentId || !courseId}
            >
              {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Create Enrollment
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
