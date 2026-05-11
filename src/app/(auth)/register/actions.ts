"use server";

import * as z from "zod";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { checkIpAndEmailRateLimit } from "@/lib/rate-limit";

const registerSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8).regex(/[a-zA-Z]/).regex(/[0-9]/),
});

export async function registerStudent(input: unknown) {
  try {
    const validated = registerSchema.safeParse(input);
    if (!validated.success) {
      return { error: "Invalid registration data" };
    }

    const { name, email, phone, password } = validated.data;
    const lowerEmail = email.toLowerCase();

    const rateLimit = await checkIpAndEmailRateLimit({
      scope: "register",
      email: lowerEmail,
      ipLimit: 10,
      emailLimit: 3,
      windowMs: 60 * 60 * 1000,
    });

    if (!rateLimit.ok) {
      return { error: "Too many attempts. Please try again later." };
    }

    const existingUser = await db.user.findUnique({
      where: { email: lowerEmail },
    });

    if (existingUser) {
      return { error: "Unable to create an account with those details" };
    }

    const passwordHash = await hashPassword(password);

    const user = await db.user.create({
      data: {
        name,
        email: lowerEmail,
        phone,
        passwordHash,
        role: "STUDENT",
      },
    });

    return { success: true, userId: user.id };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}
