import "server-only";

/**
 * Production error logging utility.
 * Wraps console.error with structured logging and Sentry integration.
 */

let sentryInit: typeof import("@sentry/nextjs") | null = null;

async function getSentry() {
  if (!sentryInit) {
    try {
      sentryInit = await import("@sentry/nextjs");
    } catch {
      // Sentry not configured — fall back to console
      return null;
    }
  }
  return sentryInit;
}

/**
 * Log an error with structured context.
 * In production, sends to Sentry. Always logs to console as fallback.
 */
export async function logError(
  error: unknown,
  context?: Record<string, unknown>
): Promise<void> {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  console.error("[ERROR]", message, context ?? "", stack ?? "");

  const sentry = await getSentry();
  if (sentry) {
    sentry.captureException(error, {
      extra: context,
    });
  }
}

/**
 * Capture a security event (rate limit hit, unauthorized access, etc.)
 */
export async function logSecurityEvent(
  event: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  console.warn("[SECURITY]", event, metadata ?? "");

  const sentry = await getSentry();
  if (sentry) {
    sentry.captureMessage(`SECURITY: ${event}`, {
      level: "warning",
      extra: metadata,
    });
  }
}

/**
 * Log an informational event.
 */
export async function logInfo(
  message: string,
  context?: Record<string, unknown>
): Promise<void> {
  if (process.env.NODE_ENV === "development") {
    console.log("[INFO]", message, context ?? "");
    return;
  }

  const sentry = await getSentry();
  if (sentry) {
    sentry.captureMessage(message, {
      level: "info",
      extra: context,
    });
  }
}