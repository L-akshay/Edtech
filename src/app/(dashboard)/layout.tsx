import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireFreshUser } from "@/lib/auth-helpers";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireFreshUser();

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: session.user.role,
  };

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
