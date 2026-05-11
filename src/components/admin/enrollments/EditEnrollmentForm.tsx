"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteEnrollment,
  updateEnrollment,
} from "@/app/(dashboard)/admin/enrollments/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type EditEnrollmentFormProps = {
  enrollment: {
    id: string;
    studentName: string;
    studentEmail: string;
    courseTitle: string;
    teacherName: string;
    status: string;
    expiresAt: string;
    notes: string;
  };
};

export function EditEnrollmentForm({ enrollment }: EditEnrollmentFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, startDeleteTransition] = useTransition();
  const [status, setStatus] = useState(enrollment.status);
  const [expiresAt, setExpiresAt] = useState(enrollment.expiresAt);
  const [notes, setNotes] = useState(enrollment.notes);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await updateEnrollment(enrollment.id, {
        status,
        expiresAt,
        notes,
      });

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      toast.success("Enrollment updated.");
      router.refresh();
    });
  }

  function handleDelete() {
    startDeleteTransition(async () => {
      const result = await deleteEnrollment(enrollment.id);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      toast.success("Enrollment deleted.");
      router.push("/admin/enrollments");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Enrollment Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Student:</span>{" "}
            {enrollment.studentName} ({enrollment.studentEmail})
          </p>
          <p>
            <span className="font-medium text-foreground">Course:</span>{" "}
            {enrollment.courseTitle}
          </p>
          <p>
            <span className="font-medium text-foreground">Teacher:</span>{" "}
            {enrollment.teacherName}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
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
              <Button type="submit" className="btn-dark" disabled={pending}>
                {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-destructive/20 bg-destructive/5">
        <CardContent className="flex flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-destructive">Delete Enrollment</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Remove this enrollment record permanently.
            </p>
          </div>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}
            Delete Enrollment
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
