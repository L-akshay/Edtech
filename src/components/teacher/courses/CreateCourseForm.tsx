"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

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
import { createCourse } from "@/app/(dashboard)/teacher/courses/actions";
import { slugify } from "@/lib/slug-utils";

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title too long"),
  slug: z.string().optional(),
  description: z.string().min(50, "Description must be at least 50 characters").max(2000, "Description too long"),
  type: z.enum(["NAZRA", "TAJWEED", "HIFZ", "QAIDA", "ARABIC", "OTHER"]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  priceInr: z.coerce.number().min(0, "Price cannot be negative"),
  priceDisplay: z.string().optional(),
  maxStudents: z.coerce.number().min(1, "Must allow at least 1 student"),
  isPublished: z.boolean(),
});

export function CreateCourseForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      type: "NAZRA",
      level: "BEGINNER",
      priceInr: 0,
      priceDisplay: "",
      maxStudents: 10,
      isPublished: false,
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
      const result = await createCourse(values);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Course created successfully!");
      router.push(`/teacher/courses/${result.courseId}`);
    } catch (error) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-card p-6 rounded-lg border">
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
              <FormDescription>Leave blank to auto-generate from title.</FormDescription>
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
                <FormDescription>Numeric value for backend processing.</FormDescription>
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
                <FormDescription>Marketing display string.</FormDescription>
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

        <FormField
          control={form.control}
          name="isPublished"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Publish immediately?</FormLabel>
                <FormDescription>
                  If checked, the course will be visible to students right away.
                </FormDescription>
              </div>
              <FormControl>
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  disabled={isLoading}
                  className="h-4 w-4"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4 border-t pt-4">
          <Button type="button" variant="outline" onClick={() => router.push("/teacher/courses")} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" className="btn-dark" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Course"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
