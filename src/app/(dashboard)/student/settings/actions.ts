"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { requireStudent } from "@/lib/auth-helpers";
import { COMMON_TIMEZONES } from "@/lib/timezones";

export type StudentSettingsActionResult = {
  ok: boolean;
  message: string;
};

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30),
  avatar: z.string().trim().max(500),
  timezone: z.enum(COMMON_TIMEZONES),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function isValidOptionalUrl(value: string): boolean {
  if (!value) {
    return true;
  }

  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export async function updateStudentProfile(input: {
  name: string;
  phone: string;
  avatar: string;
  timezone: string;
}): Promise<StudentSettingsActionResult> {
  const session = await requireStudent();
  const validated = profileSchema.safeParse(input);

  if (!validated.success) {
    return { ok: false, message: "Please check your profile details." };
  }

  if (!isValidOptionalUrl(validated.data.avatar)) {
    return { ok: false, message: "Please enter a valid avatar URL." };
  }

  await db.user.update({
    where: { id: session.user.id },
    data: {
      name: validated.data.name,
      phone: validated.data.phone || null,
      avatar: validated.data.avatar || null,
      timezone: validated.data.timezone,
    },
  });

  revalidatePath("/student/settings");
  revalidatePath("/student");

  return { ok: true, message: "Profile updated." };
}

export async function changeStudentPassword(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<StudentSettingsActionResult> {
  const session = await requireStudent();
  const validated = passwordSchema.safeParse(input);

  if (!validated.success) {
    return {
      ok: false,
      message: validated.error.issues[0]?.message || "Please check your password.",
    };
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { passwordHash: true },
  });

  if (!user?.passwordHash) {
    return {
      ok: false,
      message: "Password changes are only available for password accounts.",
    };
  }

  const currentPasswordMatches = await verifyPassword(
    validated.data.currentPassword,
    user.passwordHash
  );

  if (!currentPasswordMatches) {
    return { ok: false, message: "Current password is incorrect." };
  }

  const passwordHash = await hashPassword(validated.data.newPassword);

  await db.user.update({
    where: { id: session.user.id },
    data: { passwordHash },
  });

  return { ok: true, message: "Password changed." };
}
