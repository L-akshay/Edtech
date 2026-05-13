"use client";

import { useMemo, useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, ClipboardCheck, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { createHomework } from "@/app/(dashboard)/teacher/homework/actions";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const COURSE_LEVEL_VALUE = "__course__";

const schema = z.object({
  courseId: z.string().min(1, "Select a course"),
  sessionId: z.string().optional().default(COURSE_LEVEL_VALUE),
  title: z.string().min(3, "Title must be at least 3 characters").max(120),
  description: z
    .string()
    .min(10, "Instructions must be at least 10 characters")
    .max(5000),
  dueDate: z.date(),
});

export type HomeworkSessionOption = {
  id: string;
  title: string;
  courseId?: string;
  scheduledStart?: string | Date;
};

export type HomeworkCourseOption = {
  id: string;
  title: string;
  sessions: HomeworkSessionOption[];
};

interface CreateHomeworkDialogProps {
  courseId?: string;
  courseTitle?: string;
  sessionId?: string | null;
  sessionTitle?: string;
  sessions?: HomeworkSessionOption[];
  courses?: HomeworkCourseOption[];
  triggerLabel?: string;
  triggerVariant?: ComponentProps<typeof Button>["variant"];
  triggerClassName?: string;
}

function formatSessionLabel(session: HomeworkSessionOption): string {
  if (!session.scheduledStart) return session.title;

  const date =
    typeof session.scheduledStart === "string"
      ? new Date(session.scheduledStart)
      : session.scheduledStart;

  if (Number.isNaN(date.getTime())) return session.title;

  return `${session.title} - ${format(date, "MMM d")}`;
}

export function CreateHomeworkDialog({
  courseId,
  courseTitle,
  sessionId,
  sessionTitle,
  sessions = [],
  courses = [],
  triggerLabel = "Create Assignment",
  triggerVariant = "outline",
  triggerClassName,
}: CreateHomeworkDialogProps) {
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
      description: "",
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
      const result = await createHomework({
        courseId: values.courseId,
        sessionId:
          values.sessionId && values.sessionId !== COURSE_LEVEL_VALUE
            ? values.sessionId
            : undefined,
        title: values.title,
        description: values.description,
        dueDate: values.dueDate.toISOString(),
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Assignment created.");
      setOpen(false);
      form.reset({
        courseId: courseId ?? "",
        sessionId: sessionId ?? COURSE_LEVEL_VALUE,
        title: "",
        description: "",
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
          <DialogTitle>Create Assignment</DialogTitle>
          <DialogDescription>
            {isCourseLocked
              ? `This assignment will be saved under ${courseTitle ?? "this course"}.`
              : "Choose the course first, then optionally attach the assignment to a session."}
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
                  Session is locked for this assignment.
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
                          <SelectValue placeholder="Course-level assignment" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={COURSE_LEVEL_VALUE}>
                          Course-level assignment
                        </SelectItem>
                        {selectedSessions.map((session) => (
                          <SelectItem key={session.id} value={session.id}>
                            {formatSessionLabel(session)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Leave this as course-level when the task is not tied to a
                      specific live class.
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
                      placeholder="Practice Surah Al-Fatiha"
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instructions</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe exactly what students should revise or submit."
                      className="min-h-[110px]"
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
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          disabled={isLoading}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? format(field.value, "PPP") : "Pick a date"}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {courses.length === 0 && !isCourseLocked ? (
              <div className="rounded-xl border border-dashed border-accent/40 bg-accent/10 p-4 text-sm text-muted-foreground">
                You need a course before creating assignments.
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
                  <ClipboardCheck className="mr-2 h-4 w-4" />
                )}
                Create Assignment
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
