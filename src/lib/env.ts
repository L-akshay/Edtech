import "server-only";

/**
 * Centralized environment variable validation.
 * Fails fast at startup with clear error messages.
 */

interface EnvConfig {
  DATABASE_URL: string;
  AUTH_SECRET: string;
  RESEND_API_KEY: string;
  FROM_EMAIL: string;
  NEXT_PUBLIC_APP_URL: string;
  CRON_SECRET: string;
  SENTRY_DSN?: string;
  GEMINI_API_KEY?: string;
}

const requiredVars: (keyof EnvConfig)[] = [
  "DATABASE_URL",
  "AUTH_SECRET",
  "RESEND_API_KEY",
  "FROM_EMAIL",
  "NEXT_PUBLIC_APP_URL",
  "CRON_SECRET",
];

function validateEnv(): EnvConfig {
  const missing: string[] = [];

  for (const key of requiredVars) {
    if (!process.env[key]?.trim()) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n  ${missing.join("\n  ")}\n\n` +
      "Set these in .env.local or your deployment environment."
    );
  }

  // Validate DATABASE_URL format
  const dbUrl = process.env.DATABASE_URL!;
  if (!dbUrl.startsWith("postgresql://") && !dbUrl.startsWith("postgres://")) {
    throw new Error("DATABASE_URL must start with 'postgresql://' or 'postgres://'");
  }

  // Validate AUTH_SECRET length
  if ((process.env.AUTH_SECRET?.length ?? 0) < 32) {
    throw new Error("AUTH_SECRET must be at least 32 characters long");
  }

  // Validate NEXT_PUBLIC_APP_URL
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  if (!appUrl.startsWith("http://") && !appUrl.startsWith("https://")) {
    throw new Error("NEXT_PUBLIC_APP_URL must start with http:// or https://");
  }

  if (appUrl.endsWith("/")) {
    throw new Error("NEXT_PUBLIC_APP_URL must not have a trailing slash");
  }

  return {
    DATABASE_URL: dbUrl,
    AUTH_SECRET: process.env.AUTH_SECRET!,
    RESEND_API_KEY: process.env.RESEND_API_KEY!,
    FROM_EMAIL: process.env.FROM_EMAIL!,
    NEXT_PUBLIC_APP_URL: appUrl,
    SENTRY_DSN: process.env.SENTRY_DSN,
    CRON_SECRET: process.env.CRON_SECRET!,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
}

export function getDatabaseUrl(): string {
  const dbUrl = process.env.DATABASE_URL;

  if (!dbUrl?.trim()) {
    throw new Error(
      "Missing required environment variable: DATABASE_URL\n\n" +
      "Set this in .env.local or your deployment environment."
    );
  }

  if (!dbUrl.startsWith("postgresql://") && !dbUrl.startsWith("postgres://")) {
    throw new Error("DATABASE_URL must start with 'postgresql://' or 'postgres://'");
  }

  return dbUrl;
}

let cachedEnv: EnvConfig | null = null;

/**
 * Get validated environment variables.
 * Cached after first call for performance.
 */
export function getEnv(): EnvConfig {
  if (!cachedEnv) {
    cachedEnv = validateEnv();
  }
  return cachedEnv;
}

/**
 * Quick check: are all required env vars present?
 * Returns true/false instead of throwing.
 */
export function isEnvValid(): boolean {
  try {
    validateEnv();
    return true;
  } catch {
    return false;
  }
}
