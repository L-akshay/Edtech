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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus, Search, Users } from "lucide-react";
import Link from "next/link";
import type { Prisma, Role } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";

const roleFilters: Role[] = ["STUDENT", "TEACHER", "ADMIN", "SUPER_ADMIN"];

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const page = Number(params.page) || 1;
  const pageSize = 20;
  const q = typeof params.q === "string" ? params.q : "";
  const rawRole = typeof params.role === "string" ? params.role : "";
  const role = roleFilters.includes(rawRole as Role) ? (rawRole as Role) : "";

  const whereClause: Prisma.UserWhereInput = {
    ...(role ? { role } : {}),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const [users, totalCount] = await Promise.all([
    db.user.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.user.count({ where: whereClause }),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Create and manage students, teachers, admins, and access details."
        action={
          <Button asChild className="btn-dark">
            <Link href="/admin/users/new">
              <Plus className="h-4 w-4" />
              Create User
            </Link>
          </Button>
        }
      />

      <div className="premium-surface flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={!role ? "default" : "outline"} asChild size="sm">
            <Link href={`/admin/users?q=${q}`}>All</Link>
          </Button>
          <Button variant={role === "STUDENT" ? "default" : "outline"} asChild size="sm">
            <Link href={`/admin/users?role=STUDENT&q=${q}`}>Students</Link>
          </Button>
          <Button variant={role === "TEACHER" ? "default" : "outline"} asChild size="sm">
            <Link href={`/admin/users?role=TEACHER&q=${q}`}>Teachers</Link>
          </Button>
          <Button variant={role === "ADMIN" ? "default" : "outline"} asChild size="sm">
            <Link href={`/admin/users?role=ADMIN&q=${q}`}>Admins</Link>
          </Button>
        </div>
        
        <form className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            name="q"
            defaultValue={q}
            placeholder="Search users..." 
            className="pl-8" 
          />
          {role && <input type="hidden" name="role" value={role} />}
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm shadow-primary/5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8">
                  <EmptyState
                    icon={<Users className="h-6 w-6" />}
                    title="No users found"
                    description="Try changing the filters or create the first account."
                    action={
                      <Button asChild variant="outline">
                        <Link href="/admin/users/new">Create user</Link>
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === "SUPER_ADMIN" ? "destructive" : user.role === "ADMIN" ? "default" : "secondary"}>
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.phone || "-"}</TableCell>
                  <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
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
                          <Link href={`/admin/users/${user.id}`}>View & Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/users/${user.id}?action=reset`}>Reset Password</Link>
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

      {totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            variant="outline"
            size="sm"
            asChild
            disabled={page <= 1}
          >
            <Link href={`/admin/users?page=${page > 1 ? page - 1 : 1}&role=${role}&q=${q}`} className={page <= 1 ? "pointer-events-none opacity-50" : ""}>
              Previous
            </Link>
          </Button>
          <div className="text-sm font-medium text-muted-foreground">
            Page {page} of {totalPages}
          </div>
          <Button
            variant="outline"
            size="sm"
            asChild
            disabled={page >= totalPages}
          >
            <Link href={`/admin/users?page=${page < totalPages ? page + 1 : totalPages}&role=${role}&q=${q}`} className={page >= totalPages ? "pointer-events-none opacity-50" : ""}>
              Next
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
