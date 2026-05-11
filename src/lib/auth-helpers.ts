import "server-only";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { Session } from "next-auth";
import type { Role } from "@/generated/prisma/client";

export class AuthzError extends Error {
  code: "UNAUTHENTICATED" | "UNAUTHORIZED";

  constructor(code: "UNAUTHENTICATED" | "UNAUTHORIZED", message: string) {
    super(message);
    this.name = "AuthzError";
    this.code = code;
  }
}

type FailureMode = "redirect" | "throw";

type RequireOptions = {
  unauthenticated?: FailureMode;
  unauthorized?: FailureMode;
};

export type FreshUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string | null;
  phone: string | null;
  timezone: string;
  emailVerified: Date | null;
};

export type FreshSession = Session & {
  user: Session["user"] & {
    id: string;
    role: Role;
    name: string;
    email: string;
    image?: string | null;
  };
};

function handleUnauthenticated(options?: RequireOptions): never {
  if (options?.unauthenticated === "throw") {
    throw new AuthzError("UNAUTHENTICATED", "Authentication required");
  }

  redirect("/login");
}

function handleUnauthorized(options?: RequireOptions): never {
  if (options?.unauthorized === "throw") {
    throw new AuthzError("UNAUTHORIZED", "You do not have permission");
  }

  redirect("/unauthorized");
}

export function isAuthzError(error: unknown): error is AuthzError {
  return error instanceof AuthzError;
}

export function authzErrorMessage(error: unknown): string | null {
  if (!isAuthzError(error)) {
    return null;
  }

  return error.code === "UNAUTHENTICATED" ? "Unauthorized" : "Unauthorized";
}

/**
 * Load the current user from the database using only the Auth.js session id.
 * This deliberately avoids trusting JWT role claims for sensitive checks.
 */
export async function getFreshUser(): Promise<FreshUser | null> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return null;
  }

  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      phone: true,
      timezone: true,
      emailVerified: true,
    },
  });
}

async function getFreshSession(): Promise<FreshSession | null> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!session?.user || !userId) {
    return null;
  }

  const freshUser = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
    },
  });

  if (!freshUser) {
    return null;
  }

  return {
    ...session,
    user: {
      ...session.user,
      id: freshUser.id,
      name: freshUser.name,
      email: freshUser.email,
      image: freshUser.avatar,
      role: freshUser.role,
    },
  } as FreshSession;
}

/**
 * Get the current session (server-side).
 * Returns null if not authenticated.
 */
export async function getSession() {
  return getFreshSession();
}

/**
 * Require authentication. Redirects to /login if no session.
 * Returns the session if authenticated.
 */
export async function requireFreshUser(
  options?: RequireOptions
): Promise<FreshSession> {
  const session = await getFreshSession();

  if (!session?.user) {
    handleUnauthenticated(options);
  }

  return session;
}

export const requireAuth = requireFreshUser;

/**
 * Require specific role(s). Redirects to /unauthorized if the user's
 * role does not match any of the provided roles.
 * Also redirects to /login if not authenticated.
 */
export async function requireRole(
  roles: Role | Role[],
  options?: RequireOptions
): Promise<FreshSession> {
  const session = await requireFreshUser(options);
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  if (!allowedRoles.includes(session.user.role)) {
    handleUnauthorized(options);
  }

  return session;
}

export function requireAdmin(options?: RequireOptions): Promise<FreshSession> {
  return requireRole(["ADMIN", "SUPER_ADMIN"], options);
}

export function requireTeacher(options?: RequireOptions): Promise<FreshSession> {
  return requireRole("TEACHER", options);
}

export function requireStudent(options?: RequireOptions): Promise<FreshSession> {
  return requireRole("STUDENT", options);
}

/**
 * Boolean helper — is this session a student?
 */
export function isStudent(session: Session | null): boolean {
  return session?.user?.role === "STUDENT";
}

/**
 * Boolean helper — is this session a teacher?
 */
export function isTeacher(session: Session | null): boolean {
  return session?.user?.role === "TEACHER";
}

/**
 * Boolean helper — is this session an admin (ADMIN or SUPER_ADMIN)?
 */
export function isAdmin(session: Session | null): boolean {
  return (
    session?.user?.role === "ADMIN" ||
    session?.user?.role === "SUPER_ADMIN"
  );
}

/**
 * Boolean helper — is this session a super admin?
 */
export function isSuperAdmin(session: Session | null): boolean {
  return session?.user?.role === "SUPER_ADMIN";
}

export async function requireCourseOwnership(courseId: string) {
  const session = await requireFreshUser();
  const userId = session.user.id;
  const role = session.user.role;

  const course = await db.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    notFound();
  }

  if (role === "SUPER_ADMIN" || course.teacherId === userId) {
    return course;
  }

  notFound();
}

export async function requireEnrollment(courseId: string) {
  const session = await requireStudent();

  const enrollment = await db.enrollment.findFirst({
    where: {
      courseId,
      studentId: session.user.id,
      status: { in: ["ACTIVE", "COMPLETED"] },
      OR: [
        { expiresAt: null },
        { expiresAt: { gte: new Date() } },
        { status: "COMPLETED" },
      ],
    },
    include: {
      course: {
        include: {
          teacher: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  if (!enrollment) {
    notFound();
  }

  return enrollment;
}
