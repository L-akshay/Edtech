"use server";

import * as z from "zod";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { checkIpRateLimit } from "@/lib/rate-limit";
import { hashToken } from "@/lib/tokens";

const resetSchema = z.object({
  token: z.string(),
  password: z.string()
    .min(8)
    .regex(/[a-zA-Z]/)
    .regex(/[0-9]/),
});

export async function completePasswordReset(input: unknown) {
  try {
    const validated = resetSchema.safeParse(input);
    if (!validated.success) {
      return { error: "Invalid password format" };
    }

    const { token, password } = validated.data;

    const rateLimit = await checkIpRateLimit({
      scope: "reset-password",
      limit: 10,
      windowMs: 60 * 60 * 1000,
    });

    if (!rateLimit.ok) {
      return { error: "Too many attempts. Please try again later." };
    }

    const resetToken = await db.passwordResetToken.findUnique({
      where: { token: hashToken(token) },
      include: { user: true },
    });

    if (!resetToken) {
      return { error: "Invalid or expired reset token" };
    }

    if (resetToken.used) {
      return { error: "This reset link has already been used" };
    }

    if (resetToken.expiresAt < new Date()) {
      return { error: "This reset link has expired" };
    }

    const passwordHash = await hashPassword(password);

    await db.$transaction([
      db.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      db.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { used: true },
      }),
      db.passwordResetToken.updateMany({
        where: { 
          userId: resetToken.userId, 
          used: false,
          id: { not: resetToken.id }
        },
        data: { used: true },
      })
    ]);

    return { success: true };
  } catch (error) {
    console.error("Reset password error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}
