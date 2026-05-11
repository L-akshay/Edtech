"use server";

import * as z from "zod";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { passwordResetEmail } from "@/lib/email-templates";
import { checkIpAndEmailRateLimit } from "@/lib/rate-limit";
import { createSecureToken, hashToken } from "@/lib/tokens";

const schema = z.object({
  email: z.string().email(),
});

export async function requestPasswordReset(input: string) {
  try {
    const validated = schema.safeParse({ email: input });
    if (!validated.success) {
      return { success: true }; // generic success to not leak
    }

    const email = validated.data.email.toLowerCase();

    const rateLimit = await checkIpAndEmailRateLimit({
      scope: "forgot-password",
      email,
      ipLimit: 10,
      emailLimit: 3,
      windowMs: 60 * 60 * 1000,
    });

    if (!rateLimit.ok) {
      return { success: true };
    }

    const user = await db.user.findUnique({
      where: { email },
    });

    if (user) {
      const token = createSecureToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await db.passwordResetToken.create({
        data: {
          token: hashToken(token),
          userId: user.id,
          expiresAt,
        },
      });

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${token}`;

      const { subject, html, text } = passwordResetEmail(user.name, resetUrl);

      await sendEmail({
        to: user.email,
        subject,
        html,
        text,
      });
    }

    // ALWAYS return success to prevent email enumeration
    return { success: true };
  } catch (error) {
    console.error("Forgot password error:", error);
    return { success: true }; // Still return true
  }
}
