import { db } from "@/lib/db";
import { EditUserForm } from "@/components/admin/users/EditUserForm";
import { requireAdmin } from "@/lib/auth-helpers";
import { notFound } from "next/navigation";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin();
  const currentUserRole = session.user.role;
  const currentUserId = session.user.id;

  const { id } = await params;

  const user = await db.user.findUnique({
    where: { id },
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit User</h1>
        <p className="text-muted-foreground mt-2">
          Update details and manage access for {user.name}.
        </p>
      </div>
      <EditUserForm 
        user={user} 
        currentUserRole={currentUserRole} 
        currentUserId={currentUserId}
      />
    </div>
  );
}
