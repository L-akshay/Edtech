import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isEnvValid } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();

  // Check database connectivity
  let dbStatus: "healthy" | "unhealthy" = "healthy";
  let dbError: string | null = null;

  try {
    await db.$queryRaw`SELECT 1`;
  } catch (error) {
    dbStatus = "unhealthy";
    dbError = error instanceof Error ? error.message : "Unknown database error";
  }

  const elapsed = Date.now() - start;

  const statusCode = dbStatus === "healthy" ? 200 : 503;

  return NextResponse.json(
    {
      status: statusCode === 200 ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      db: {
        status: dbStatus,
        error: dbError,
        latencyMs: elapsed,
      },
      env: {
        valid: isEnvValid(),
      },
      version: process.env.NEXT_PUBLIC_APP_VERSION ?? "0.1.0",
    },
    { status: statusCode }
  );
}