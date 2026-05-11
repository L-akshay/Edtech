import "server-only";

import { headers } from "next/headers";

type Bucket = {
  count: number;
  resetAt: number;
};

type RateLimitResult = {
  ok: boolean;
  retryAfterSeconds?: number;
};

const globalForRateLimit = globalThis as unknown as {
  quranLearnRateLimits?: Map<string, Bucket>;
};

const buckets =
  globalForRateLimit.quranLearnRateLimits ??
  new Map<string, Bucket>();

globalForRateLimit.quranLearnRateLimits = buckets;

function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase() || "unknown";
}

export async function getRequestIp(): Promise<string> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  const realIp = headerList.get("x-real-ip");

  if (forwardedFor) {
    return normalizeIdentifier(forwardedFor.split(",")[0] || "unknown");
  }

  return normalizeIdentifier(realIp || "unknown");
}

export function consumeRateLimit({
  scope,
  identifier,
  limit,
  windowMs,
}: {
  scope: string;
  identifier: string;
  limit: number;
  windowMs: number;
}): RateLimitResult {
  const now = Date.now();
  const key = `${scope}:${normalizeIdentifier(identifier)}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });
    return { ok: true };
  }

  if (existing.count >= limit) {
    return {
      ok: false,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  buckets.set(key, existing);
  return { ok: true };
}

export async function checkIpRateLimit(options: {
  scope: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const ip = await getRequestIp();

  return consumeRateLimit({
    ...options,
    identifier: ip,
  });
}

export async function checkIpAndEmailRateLimit({
  scope,
  email,
  ipLimit,
  emailLimit,
  windowMs,
}: {
  scope: string;
  email?: string | null;
  ipLimit: number;
  emailLimit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const ipResult = await checkIpRateLimit({
    scope: `${scope}:ip`,
    limit: ipLimit,
    windowMs,
  });

  if (!ipResult.ok) {
    return ipResult;
  }

  if (!email) {
    return { ok: true };
  }

  return consumeRateLimit({
    scope: `${scope}:email`,
    identifier: email,
    limit: emailLimit,
    windowMs,
  });
}
