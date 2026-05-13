import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BookOpen, MoreHorizontal, Plus, Search } from "lucide-react";
import Link from "next/link";
import { requireTeacher } from "@/lib/auth-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";

export default async function TeacherCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await requireTeacher();
  const userId = session.user.id;

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const statusParam = typeof params.status === "string" ? params.status : "all";

  const whereClause: Prisma.CourseWhereInput = {
    teacherId: userId,
    ...(statusParam === "published" && { isPublished: true }),
    ...(statusParam === "draft" && { isPublished: false }),
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const courses = await db.course.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { enrollments: { where: { status: "ACTIVE" } }, sessions: true }
      }
    }
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Courses"
        description="Manage course content, sessions, homework, and notes."
        action={
          <Button asChild className="btn-dark">
            <Link href="/teacher/courses/new">
              <Plus className="h-4 w-4" />
              Create Course
            </Link>
          </Button>
        }
      />

      <div className="premium-surface flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={statusParam === "all" ? "default" : "outline"} asChild size="sm">
            <Link href={`/teacher/courses?q=${q}`}>All</Link>
          </Button>
          <Button variant={statusParam === "published" ? "default" : "outline"} asChild size="sm">
            <Link href={`/teacher/courses?status=published&q=${q}`}>Published</Link>
          </Button>
          <Button variant={statusParam === "draft" ? "default" : "outline"} asChild size="sm">
            <Link href={`/teacher/courses?status=draft&q=${q}`}>Drafts</Link>
          </Button>
        </div>
        
        <form className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            name="q"
            defaultValue={q}
            placeholder="Search courses..." 
            className="pl-8" 
          />
          {statusParam !== "all" && <input type="hidden" name="status" value={statusParam} />}
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm shadow-primary/5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Students</TableHead>
              <TableHead>Sessions</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-8">
                  <EmptyState
                    icon={<BookOpen className="h-6 w-6" />}
                    title="No courses yet"
                    description="Create your first Quran course, then schedule sessions and add homework."
                    action={
                      <Button asChild variant="outline">
                        <Link href="/teacher/courses/new">
                          Create your first course
                        </Link>
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium">{course.title}</TableCell>
                  <TableCell>{course.type}</TableCell>
                  <TableCell>{course.level}</TableCell>
                  <TableCell>
                    {course.priceDisplay || `₹${(course.priceInr / 100).toFixed(2)}`}
                  </TableCell>
                  <TableCell>{course._count.enrollments}</TableCell>
                  <TableCell>{course._count.sessions}</TableCell>
                  <TableCell>
                    <Badge variant={course.isPublished ? "default" : "secondary"}>
                      {course.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/teacher/courses/${course.id}`}>View & Edit</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
