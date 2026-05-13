"use client";

import { useMemo, useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { FileText, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { createNote } from "@/app/(dashboard)/teacher/notes/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isValidSafeUrl } from "@/lib/url-validation";

const COURSE_LEVEL_VALUE = "__course__";

const schema = z
  .object({
    courseId: z.string().min(1, "Select a course"),
    sessionId: z.string().optional().default(COURSE_LEVEL_VALUE),
    title: z.string().min(3, "Title must be at least 3 characters").max(200),
    content: z.string().trim().max(20000).optional().default(""),
    fileUrl: z
      .string()
      .trim()
      .max(500)
      .optional()
      .default("")
      .refine((value) => !value || isValidSafeUrl(value), {
        message: "Use a safe https link.",
      }),
    visibility: z.enum(["PRIVATE", "COURSE", "PUBLIC"]),
  })
  .superRefine((value, ctx) => {
    if (!value.content && !value.fileUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["content"],
        message: "Add note content or a resource link.",
      });
    }
  });

export type NoteSessionOption = {
  id: string;
  title: string;
  courseId?: string;
  scheduledStart?: string | Date;
};

export type NoteCourseOption = {
  id: string;
  title: string;
  sessions: NoteSessionOption[];
};

interface CreateNoteDialogProps {
  courseId?: string;
  courseTitle?: string;
  sessionId?: string | null;
  sessionTitle?: string;
  sessions?: NoteSessionOption[];
  courses?: NoteCourseOption[];
  triggerLabel?: string;
  triggerVariant?: ComponentProps<typeof Button>["variant"];
  triggerClassName?: string;
}

function formatSessionLabel(session: NoteSessionOption): string {
  if (!session.scheduledStart) return session.title;

  const date =
    typeof session.scheduledStart === "string"
      ? new Date(session.scheduledStart)
      : session.scheduledStart;

  if (Number.isNaN(date.getTime())) return session.title;

  return `${session.title} - ${format(date, "MMM d")}`;
}

export function CreateNoteDialog({
  courseId,
  courseTitle,
  sessionId,
  sessionTitle,
  sessions = [],
  courses = [],
  triggerLabel = "Add Note",
  triggerVariant = "outline",
  triggerClassName,
}: CreateNoteDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isCourseLocked = Boolean(courseId);
  const isSessionLocked = Boolean(sessionId);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      courseId: courseId ?? "",
      sessionId: sessionId ?? COURSE_LEVEL_VALUE,
      title: "",
      content: "",
      fileUrl: "",
      visibility: "COURSE",
    },
  }) as any;

  const selectedCourseId = form.watch("courseId") as string;
  const selectedSessions = useMemo(() => {
    if (isCourseLocked) return sessions;
    return (
      courses.find((course) => course.id === selectedCourseId)?.sessions ?? []
    );
  }, [courses, isCourseLocked, selectedCourseId, sessions]);

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);
    try {
      const result = await createNote({
        courseId: values.courseId,
        sessionId:
          values.sessionId && values.sessionId !== COURSE_LEVEL_VALUE
            ? values.sessionId
            : undefined,
        title: values.title,
        content: values.content,
        fileUrl: values.fileUrl,
        visibility: values.visibility,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Note saved.");
      setOpen(false);
      form.reset({
        courseId: courseId ?? "",
        sessionId: sessionId ?? COURSE_LEVEL_VALUE,
        title: "",
        content: "",
        fileUrl: "",
        visibility: "COURSE",
      });
      router.refresh();
    } catch {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant={triggerVariant}
          className={triggerClassName}
        >
          <Plus className="mr-2 h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Note or Resource</DialogTitle>
          <DialogDescription>
            {isCourseLocked
              ? `This note will be saved under ${courseTitle ?? "this course"}.`
              : "Choose a course before adding a note or resource."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {isCourseLocked ? (
              <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-sm">
                <p className="font-semibold text-primary">
                  {courseTitle ?? "Selected course"}
                </p>
                <p className="text-muted-foreground">
                  Course is locked to this workspace.
                </p>
              </div>
            ) : (
              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <Select
                      disabled={isLoading || courses.length === 0}
                      onValueChange={(value) => {
                        field.onChange(value);
                        form.setValue("sessionId", COURSE_LEVEL_VALUE);
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {isSessionLocked ? (
              <div className="rounded-xl border border-border/80 bg-muted/30 p-3 text-sm">
                <p className="font-semibold text-primary">
                  {sessionTitle ?? "Selected session"}
                </p>
                <p className="text-muted-foreground">
                  Session is locked for this note.
                </p>
              </div>
            ) : (
              <FormField
                control={form.control}
                name="sessionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Session</FormLabel>
                    <Select
                      disabled={
                        isLoading || !selectedCourseId || selectedSessions.length === 0
                      }
                      onValueChange={field.onChange}
                      value={field.value ?? COURSE_LEVEL_VALUE}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Course-level note" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={COURSE_LEVEL_VALUE}>
                          Course-level note
                        </SelectItem>
                        {selectedSessions.map((session) => (
                          <SelectItem key={session.id} value={session.id}>
                            {formatSessionLabel(session)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Leave this as course-level when the resource is useful for
                      the full course.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Tajweed rules - lesson notes"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write the note here. You can also leave this empty if you add a resource link below."
                      className="min-h-[130px]"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="fileUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Resource URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://..."
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Optional. Use trusted links only.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Visibility</FormLabel>
                  <Select
                    disabled={isLoading}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="COURSE">Course students only</SelectItem>
                      <SelectItem value="PUBLIC">Public course resource</SelectItem>
                      <SelectItem value="PRIVATE">Private to me</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {courses.length === 0 && !isCourseLocked ? (
              <div className="rounded-xl border border-dashed border-accent/40 bg-accent/10 p-4 text-sm text-muted-foreground">
                You need a course before adding notes or resources.
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="btn-dark"
                disabled={isLoading || (!isCourseLocked && !selectedCourseId)}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="mr-2 h-4 w-4" />
                )}
                Save Note
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
