"use server";

import * as z from "zod";
import crypto from "crypto";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import {
  authzErrorMessage,
  requireAdmin,
} from "@/lib/auth-helpers";
import { sendEmail } from "@/lib/email";
import { newUserCredentialsEmail } from "@/lib/email-templates";
import { createSecureToken, hashToken } from "@/lib/tokens";
import { createAuditLog } from "@/lib/audit";
import { getRequestIp } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  phone: z.string().optional(),
  role: z.enum(["STUDENT", "TEACHER", "ADMIN", "SUPER_ADMIN"]),
  password: z.string().optional(),
  generatePassword: z.boolean(),
});

export async function createUser(input: unknown) {
  try {
    const session = await requireAdmin({ unauthenticated: "throw", unauthorized: "throw" });
    const currentUserRole = session.user.role;

    const validated = schema.safeParse(input);
    if (!validated.success) {
      return { error: "Invalid user data" };
    }

    const { name, email, phone, role, password, generatePassword } = validated.data;
    const lowerEmail = email.toLowerCase();

    // Only SUPER_ADMIN can create SUPER_ADMIN
    if (role === "SUPER_ADMIN" && currentUserRole !== "SUPER_ADMIN") {
      return { error: "Only Super Admins can create new Super Admins" };
    }

    const existingUser = await db.user.findUnique({
      where: { email: lowerEmail },
    });

    if (existingUser) {
      return { error: "A user with this email already exists" };
    }

    // Trim manual passwords to prevent whitespace-induced hash mismatches.
    let finalPassword = password?.trim() || "";
    if (generatePassword) {
      finalPassword = crypto.randomBytes(8).toString("hex");
    }

    if (finalPassword.length < 8) {
      return { error: "Password must be at least 8 characters" };
    }

    const passwordHash = await hashPassword(finalPassword);

    const user = await db.user.create({
      data: {
        name,
        email: lowerEmail,
        phone,
        passwordHash,
        role,
      },
    });

    const ip = await getRequestIp().catch(() => "unknown");
    createAuditLog({
      actorId: session.user.id,
      eventType: "USER_CREATED",
      targetType: "USER",
      targetId: user.id,
      metadata: { role, email: lowerEmail },
      ipAddress: ip,
    }).catch(() => {});

    let emailSent = false;
    if (generatePassword) {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const loginUrl = `${baseUrl}/login`;

      const { subject, html, text } = newUserCredentialsEmail({
        name: user.name,
        email: user.email,
        tempPassword: finalPassword,
        loginUrl,
        role: user.role,
      });

      emailSent = await sendEmail({
        to: user.email,
        subject,
        html,
        text,
      });
    }

    return {
      success: true,
      userId: user.id,
      // Surface the generated password so the admin can share it manually
      // when RESEND_API_KEY is not configured and email delivery is skipped.
      generatedPassword: generatePassword ? finalPassword : undefined,
      emailSent: generatePassword ? emailSent : undefined,
    };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    console.error("Create user error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}

const updateSchema = z.object({
  name: z.string().min(2).max(60),
  phone: z.string().optional().nullable(),
  role: z.enum(["STUDENT", "TEACHER", "ADMIN", "SUPER_ADMIN"]),
  avatar: z.string().optional().nullable(),
});

export async function updateUser(id: string, input: unknown) {
  try {
    const session = await requireAdmin({ unauthenticated: "throw", unauthorized: "throw" });
    const currentUserId = session.user.id;
    const currentUserRole = session.user.role;

    const validated = updateSchema.safeParse(input);
    if (!validated.success) {
      return { error: "Invalid user data" };
    }

    const { name, phone, role, avatar } = validated.data;

    const targetUser = await db.user.findUnique({ where: { id } });
    if (!targetUser) return { error: "User not found" };

    const isSelf = id === currentUserId;

    // Protection logic
    if (isSelf && role !== targetUser.role) {
      return { error: "You cannot change your own role" };
    }
    
    if (targetUser.role === "SUPER_ADMIN" && currentUserRole !== "SUPER_ADMIN" && !isSelf) {
      return { error: "Only Super Admins can modify other Super Admins" };
    }

    if (role === "SUPER_ADMIN" && currentUserRole !== "SUPER_ADMIN") {
      return { error: "Only Super Admins can assign the Super Admin role" };
    }

    if (targetUser.role === "TEACHER" && role !== "TEACHER") {
      const courseCount = await db.course.count({ where: { teacherId: id } });
      if (courseCount > 0) {
        return {
          error: "Reassign or delete this teacher's courses before changing their role.",
        };
      }
    }

    if (targetUser.role === "STUDENT" && role !== "STUDENT") {
      const enrollmentCount = await db.enrollment.count({
        where: {
          studentId: id,
          status: { in: ["ACTIVE", "COMPLETED", "PENDING_PAYMENT"] },
        },
      });
      if (enrollmentCount > 0) {
        return {
          error: "Cancel or delete this student's enrollments before changing their role.",
        };
      }
    }

    await db.user.update({
      where: { id },
      data: { name, phone, role, avatar },
    });

    const ip = await getRequestIp().catch(() => "unknown");
    createAuditLog({
      actorId: currentUserId,
      eventType: targetUser.role === role ? "USER_UPDATED" : "ROLE_CHANGED",
      targetType: "USER",
      targetId: id,
      metadata: { oldRole: targetUser.role, newRole: role },
      ipAddress: ip,
    }).catch(() => {});

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    console.error("Update user error:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteUser(id: string) {
  try {
    const session = await requireAdmin({ unauthenticated: "throw", unauthorized: "throw" });
    const currentUserId = session.user.id;
    const currentUserRole = session.user.role;

    if (id === currentUserId) {
      return { error: "You cannot delete your own account" };
    }

    const targetUser = await db.user.findUnique({ where: { id } });
    if (!targetUser) return { error: "User not found" };

    if (targetUser.role === "SUPER_ADMIN" && currentUserRole !== "SUPER_ADMIN") {
      return { error: "Only Super Admins can delete other Super Admins" };
    }

    const [
      taughtCourses,
      enrollments,
      attendance,
      authoredNotes,
      smartNotes,
      submissions,
      payments,
    ] = await Promise.all([
      db.course.count({ where: { teacherId: id } }),
      db.enrollment.count({ where: { studentId: id } }),
      db.attendance.count({ where: { studentId: id } }),
      db.note.count({ where: { authorId: id } }),
      db.smartNote.count({ where: { teacherId: id } }),
      db.homeworkSubmission.count({ where: { studentId: id } }),
      db.payment.count({ where: { userId: id } }),
    ]);

    if (
      taughtCourses ||
      enrollments ||
      attendance ||
      authoredNotes ||
      smartNotes ||
      submissions ||
      payments
    ) {
      return {
        error:
          "This user has related courses, enrollments, attendance, notes, submissions, or payments. Archive/cancel related records before deletion.",
      };
    }

    await db.user.delete({ where: { id } });

    const ip = await getRequestIp().catch(() => "unknown");
    createAuditLog({
      actorId: currentUserId,
      eventType: "USER_DELETED",
      targetType: "USER",
      targetId: id,
      metadata: { role: targetUser.role, email: targetUser.email },
      ipAddress: ip,
    }).catch(() => {});

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    console.error("Delete user error:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function resetUserPassword(id: string) {
  try {
    await requireAdmin({ unauthenticated: "throw", unauthorized: "throw" });

    const targetUser = await db.user.findUnique({ where: { id } });
    if (!targetUser) return { error: "User not found" };

    // Send a reset password email exactly like the forgot password flow
    const token = createSecureToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.passwordResetToken.create({
      data: {
        token: hashToken(token),
        userId: targetUser.id,
        expiresAt,
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;

    const { passwordResetEmail } = await import("@/lib/email-templates");
    const { subject, html, text } = passwordResetEmail(targetUser.name, resetUrl);

    await sendEmail({
      to: targetUser.email,
      subject,
      html,
      text,
    });

    return { success: true };
  } catch (error) {
    const authError = authzErrorMessage(error);
    if (authError) {
      return { error: authError };
    }

    console.error("Reset password error:", error);
    return { error: "An unexpected error occurred" };
  }
}
