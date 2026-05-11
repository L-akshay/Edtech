export function sanitizeCallbackUrl(value?: string | null): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }

  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed, "https://quranlearn.local");

    if (parsed.origin !== "https://quranlearn.local") {
      return null;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

export function dashboardPathForRole(role?: string | null): string {
  if (role === "STUDENT") {
    return "/student";
  }

  if (role === "TEACHER") {
    return "/teacher";
  }

  if (role === "ADMIN" || role === "SUPER_ADMIN") {
    return "/admin";
  }

  return "/";
}
