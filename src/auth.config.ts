import type { NextAuthConfig } from "next-auth";
import { sanitizeCallbackUrl } from "@/lib/callback-url";

/**
 * Role type matching the Prisma Role enum.
 * Defined here as a string union to avoid importing from generated Prisma client
 * which uses Node.js modules incompatible with Edge Runtime.
 */
type Role = "STUDENT" | "TEACHER" | "ADMIN" | "SUPER_ADMIN";

/**
 * Auth.js configuration that is safe for Edge Runtime (middleware).
 * Does NOT import Prisma or any Node.js-only modules.
 * Providers are added in src/auth.ts (Node.js runtime only).
 */
export const authConfig: NextAuthConfig = {
  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  providers: [],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: Role }).role;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) {
        const relativeUrl = url.slice(baseUrl.length) || "/";
        return `${baseUrl}${sanitizeCallbackUrl(relativeUrl) || "/"}`;
      }

      return `${baseUrl}${sanitizeCallbackUrl(url) || "/"}`;
    },
  },
};
