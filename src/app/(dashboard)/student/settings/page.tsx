import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth-helpers";
import {
  COMMON_TIMEZONES,
  type CommonTimezone,
} from "@/lib/timezones";
import { StudentSettingsForm } from "@/components/student/StudentSettingsForm";

function normalizeTimezone(timezone: string): CommonTimezone {
  const match = COMMON_TIMEZONES.find((value) => value === timezone);
  return match || "Asia/Kolkata";
}

export default async function StudentSettingsPage() {
  const session = await requireStudent();

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      phone: true,
      avatar: true,
      timezone: true,
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your profile, timezone, and password.
        </p>
      </div>

      <StudentSettingsForm
        user={{
          name: user.name,
          phone: user.phone || "",
          avatar: user.avatar || "",
          timezone: normalizeTimezone(user.timezone),
        }}
      />
    </div>
  );
}
