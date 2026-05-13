import { DashboardHeader } from "./DashboardHeader";
import { Sidebar } from "./Sidebar";

interface DashboardShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  };
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  return (
    <div className="islamic-pattern grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden md:block">
        <Sidebar role={user.role || "STUDENT"} />
      </div>
      <div className="flex min-w-0 flex-col">
        <DashboardHeader user={user} />
        <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-5 lg:gap-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
