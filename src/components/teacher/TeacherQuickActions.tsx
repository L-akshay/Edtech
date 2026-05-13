"use client";

import Link from "next/link";
import {
  BookOpen,
  CalendarPlus,
  Inbox,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CreateHomeworkDialog } from "@/components/teacher/homework/CreateHomeworkDialog";
import { CreateNoteDialog } from "@/components/teacher/notes/CreateNoteDialog";

type TeacherCourseOption = {
  id: string;
  title: string;
  sessions: {
    id: string;
    title: string;
    courseId: string;
    scheduledStart: string;
  }[];
};

export function TeacherQuickActions({
  courses,
}: {
  courses: TeacherCourseOption[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <Button asChild variant="outline" className="h-auto justify-start p-4">
        <Link href="/teacher/courses/new">
          <Plus className="h-4 w-4 text-accent" />
          <span className="ml-2 text-left">
            <span className="block font-semibold">Create Course</span>
            <span className="block text-xs font-normal text-muted-foreground">
              Start a new course workspace
            </span>
          </span>
        </Link>
      </Button>

      <Button asChild variant="outline" className="h-auto justify-start p-4">
        <Link href="/teacher/courses">
          <CalendarPlus className="h-4 w-4 text-accent" />
          <span className="ml-2 text-left">
            <span className="block font-semibold">Schedule Session</span>
            <span className="block text-xs font-normal text-muted-foreground">
              Choose a course first
            </span>
          </span>
        </Link>
      </Button>

      <CreateHomeworkDialog
        courses={courses}
        triggerLabel="Create Assignment"
        triggerVariant="outline"
        triggerClassName="h-auto justify-start p-4"
      />

      <CreateNoteDialog
        courses={courses}
        triggerLabel="Add Note / Resource"
        triggerVariant="outline"
        triggerClassName="h-auto justify-start p-4"
      />

      <Button asChild variant="outline" className="h-auto justify-start p-4">
        <Link href="/teacher/assignments">
          <Inbox className="h-4 w-4 text-accent" />
          <span className="ml-2 text-left">
            <span className="block font-semibold">View Submissions</span>
            <span className="block text-xs font-normal text-muted-foreground">
              Review course assignments
            </span>
          </span>
        </Link>
      </Button>

      {courses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-accent/40 bg-accent/10 p-4 text-sm text-muted-foreground sm:col-span-2 xl:col-span-5">
          <div className="flex items-start gap-2">
            <BookOpen className="mt-0.5 h-4 w-4 text-accent" />
            <p>
              You need a course before creating sessions, assignments, or
              notes.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
