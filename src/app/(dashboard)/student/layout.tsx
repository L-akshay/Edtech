import { requireStudent } from "@/lib/auth-helpers";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireStudent();

  return <>{children}</>;
}
