import { CreateUserForm } from "@/components/admin/users/CreateUserForm";
import { requireAdmin } from "@/lib/auth-helpers";

export default async function NewUserPage() {
  const session = await requireAdmin();
  const role = session.user.role;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create User</h1>
        <p className="text-muted-foreground mt-2">
          Add a new student, teacher, or admin to the platform.
        </p>
      </div>
      <CreateUserForm currentUserRole={role} />
    </div>
  );
}
