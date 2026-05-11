"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Trash2, ExternalLink } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { updateCourse, togglePublish, deleteCourse } from "@/app/(dashboard)/teacher/courses/actions";
import { slugify } from "@/lib/slug-utils";

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title too long"),
  slug: z.string().min(2),
  description: z.string().min(50, "Description must be at least 50 characters").max(2000, "Description too long"),
  type: z.enum(["NAZRA", "TAJWEED", "HIFZ", "QAIDA", "ARABIC", "OTHER"]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  priceInr: z.coerce.number().min(0, "Price cannot be negative"),
  priceDisplay: z.string().optional(),
  maxStudents: z.coerce.number().min(1, "Must allow at least 1 student"),
});

export function EditCourseForm({ course }: { course: any }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const hasEnrollments = course._count?.enrollments > 0;

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      title: course.title,
      slug: course.slug,
      description: course.description,
      type: course.type,
      level: course.level,
      priceInr: course.priceInr / 100, // Convert from paise
      priceDisplay: course.priceDisplay || "",
      maxStudents: course.maxStudents,
    },
  }) as any;

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    form.setValue("title", e.target.value);
    if (!form.formState.dirtyFields.slug) {
      form.setValue("slug", slugify(e.target.value));
    }
  };

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);

    try {
      const result = await updateCourse(course.id, values);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Course updated successfully!");
      router.refresh();
    } catch (error) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleTogglePublish() {
    setIsPublishing(true);
    try {
      const result = await togglePublish(course.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`Course ${course.isPublished ? 'unpublished' : 'published'}!`);
      router.refresh();
    } catch (error) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      const result = await deleteCourse(course.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Course deleted.");
      router.push("/teacher/courses");
      router.refresh();
    } catch (error) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-card p-6 rounded-lg border">
          <div className="flex justify-between items-center pb-4 border-b">
            <div>
              <h3 className="text-lg font-medium">Basic Information</h3>
              <p className="text-sm text-muted-foreground">Status: {course.isPublished ? "Published" : "Draft"}</p>
            </div>
            <div className="flex items-center gap-2">
              {course.isPublished && (
                <Button type="button" variant="outline" size="sm" asChild>
                  <Link href={`/courses/${course.slug}`} target="_blank">
                    View Public Page <ExternalLink className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
              <Button 
                type="button" 
                variant={course.isPublished ? "outline" : "default"} 
                size="sm"
                onClick={handleTogglePublish}
                disabled={isLoading || isPublishing}
              >
                {isPublishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {course.isPublished ? "Unpublish" : "Publish Course"}
              </Button>
            </div>
          </div>

          <FormField
            control={form.control as any}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course Title</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. Master Tajweed in 30 Days" 
                    disabled={isLoading} 
                    {...field} 
                    onChange={(e) => {
                      field.onChange(e);
                      handleTitleChange(e);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>URL Slug</FormLabel>
                <FormControl>
                  <Input placeholder="master-tajweed-in-30-days" disabled={isLoading} {...field} />
                </FormControl>
                <FormDescription>Warning: Changing this will break existing links.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Describe your course..." 
                    className="min-h-[150px]"
                    disabled={isLoading} 
                    {...field} 
                  />
                </FormControl>
                <FormDescription>Supports markdown formatting.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course Type</FormLabel>
                  <Select disabled={isLoading} onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="NAZRA">Nazra</SelectItem>
                      <SelectItem value="TAJWEED">Tajweed</SelectItem>
                      <SelectItem value="HIFZ">Hifz</SelectItem>
                      <SelectItem value="QAIDA">Qaida</SelectItem>
                      <SelectItem value="ARABIC">Arabic</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Level</FormLabel>
                  <Select disabled={isLoading} onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="BEGINNER">Beginner</SelectItem>
                      <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                      <SelectItem value="ADVANCED">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priceInr"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price (INR)</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" step="1" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priceDisplay"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Display Price (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. ₹2,000/month" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxStudents"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Students</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" step="1" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end gap-4 border-t pt-4">
            <Button type="submit" className="btn-dark" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
          </div>
        </form>
      </Form>

      <div className="bg-destructive/10 border-destructive/20 border rounded-lg p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-8">
        <div>
          <h3 className="text-lg font-semibold text-destructive">Delete Course</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Permanently delete this course. This cannot be undone.
            {hasEnrollments && (
              <span className="block mt-1 font-medium text-destructive">
                Cannot delete: Course has active enrollments.
              </span>
            )}
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive" disabled={hasEnrollments || isDeleting}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Course
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Are you absolutely sure?</DialogTitle>
              <DialogDescription>
                This action cannot be undone. This will permanently delete the course and all associated data.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" disabled={isDeleting}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Yes, delete course"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
