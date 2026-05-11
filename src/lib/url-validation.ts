const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);

/**
 * Validate a URL before saving or rendering it as a clickable href.
 * Production links must be https://. Plain http:// is accepted only for
 * localhost-style development URLs.
 */
export function isValidSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;

  const trimmed = url.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);

    if (parsed.protocol === "https:") {
      return true;
    }

    if (parsed.protocol === "http:") {
      return (
        process.env.NODE_ENV !== "production" &&
        LOCAL_HOSTNAMES.has(parsed.hostname)
      );
    }

    return false;
  } catch {
    return false;
  }
}

export function getSafeUrl(url: string | null | undefined): string | null {
  if (!isValidSafeUrl(url)) {
    return null;
  }

  return url!.trim();
}

export function normalizeOptionalSafeUrl(
  url: string | null | undefined
): string | null {
  const trimmed = url?.trim() ?? "";

  if (!trimmed) {
    return null;
  }

  return getSafeUrl(trimmed);
}
