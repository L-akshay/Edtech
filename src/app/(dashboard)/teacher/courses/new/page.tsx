import { CreateCourseForm } from "@/components/teacher/courses/CreateCourseForm";

export default function NewCoursePage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create Course</h1>
        <p className="text-muted-foreground mt-2">
          Set up a new course syllabus, pricing, and settings.
        </p>
      </div>
      <CreateCourseForm />
    </div>
  );
}
