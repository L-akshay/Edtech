import Link from "next/link";
import { GraduationCap, MoreHorizontal, Plus, Search } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-helpers";
import type { EnrollmentStatus, Prisma } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";

const enrollmentStatuses: EnrollmentStatus[] = [
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
];

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function getEnrollmentsHref(status: string, q: string): string {
  const params = new URLSearchParams();

  if (status) {
    params.set("status", status);
  }

  if (q) {
    params.set("q", q);
  }

  const query = params.toString();
  return query ? `/admin/enrollments?${query}` : "/admin/enrollments";
}

export default async function AdminEnrollmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const rawStatus = typeof params.status === "string" ? params.status : "";
  const status = enrollmentStatuses.includes(rawStatus as EnrollmentStatus)
    ? (rawStatus as EnrollmentStatus)
    : "";

  const whereClause: Prisma.EnrollmentWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { student: { name: { contains: q, mode: "insensitive" } } },
            { student: { email: { contains: q, mode: "insensitive" } } },
            { course: { title: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const enrollments = await db.enrollment.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enrollments"
        description="Manage student access to teacher-led Quran courses."
        action={
          <Button asChild className="btn-dark">
            <Link href="/admin/enrollments/new">
              <Plus className="h-4 w-4" />
              Create Enrollment
            </Link>
          </Button>
        }
      />

      <div className="premium-surface flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={!status ? "default" : "outline"} asChild size="sm">
            <Link href={getEnrollmentsHref("", q)}>All</Link>
          </Button>
          {enrollmentStatuses.map((statusOption) => (
            <Button
              key={statusOption}
              variant={status === statusOption ? "default" : "outline"}
              asChild
              size="sm"
            >
              <Link href={getEnrollmentsHref(statusOption, q)}>
                {formatLabel(statusOption)}
              </Link>
            </Button>
          ))}
        </div>

        <form className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search enrollments..."
            className="pl-8"
          />
          {status ? <input type="hidden" name="status" value={status} /> : null}
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm shadow-primary/5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Teacher</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {enrollments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-8"
                >
                  <EmptyState
                    icon={<GraduationCap className="h-6 w-6" />}
                    title="No enrollments found"
                    description="Try a different filter or create the first enrollment."
                    action={
                      <Button asChild variant="outline">
                        <Link href="/admin/enrollments/new">
                          Create enrollment
                        </Link>
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              enrollments.map((enrollment) => (
                <TableRow key={enrollment.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium">{enrollment.student.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {enrollment.student.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{enrollment.course.title}</TableCell>
                  <TableCell>{enrollment.course.teacher.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {formatLabel(enrollment.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {enrollment.expiresAt
                      ? enrollment.expiresAt.toLocaleDateString()
                      : "Never"}
                  </TableCell>
                  <TableCell>
                    {enrollment.createdAt.toLocaleDateString()}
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
                          <Link href={`/admin/enrollments/${enrollment.id}/edit`}>
                            Edit
                          </Link>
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
