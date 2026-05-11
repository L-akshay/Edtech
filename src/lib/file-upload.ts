import "server-only";

export const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export type FileValidationError =
  | "FILE_TOO_LARGE"
  | "INVALID_FILE_TYPE"
  | "INVALID_FILENAME";

export interface FileValidationResult {
  ok: boolean;
  error?: FileValidationError;
  message?: string;
}

/**
 * Validate a file before upload.
 * Checks: file type, size, and filename safety.
 */
export function validateFileUpload(
  file: { name: string; type: string; size: number }
): FileValidationResult {
  // Check filename safety
  if (!isSafeFilename(file.name)) {
    return {
      ok: false,
      error: "INVALID_FILENAME",
      message: "Filename contains invalid characters or extensions.",
    };
  }

  // Check file type
  if (!ALLOWED_FILE_TYPES.includes(file.type as typeof ALLOWED_FILE_TYPES[number])) {
    return {
      ok: false,
      error: "INVALID_FILE_TYPE",
      message: `File type "${file.type}" is not allowed. Allowed: PDF, JPEG, PNG, WebP, DOC, DOCX, TXT.`,
    };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      ok: false,
      error: "FILE_TOO_LARGE",
      message: `File exceeds maximum size of ${MAX_FILE_SIZE / 1024 / 1024} MB.`,
    };
  }

  return { ok: true };
}

/**
 * Check if a filename is safe (no path traversal, no executable extensions).
 */
function isSafeFilename(name: string): boolean {
  if (!name || name.length > 255) return false;

  // Block path traversal
  if (name.includes("..") || name.includes("/") || name.includes("\\")) {
    return false;
  }

  // Block executable extensions
  const dangerousExtensions = [
    ".exe", ".bat", ".cmd", ".com", ".msi", ".scr", ".ps1",
    ".sh", ".bash", ".vbs", ".jse", ".wsf", ".wsh",
    ".hta", ".jar", ".dll", ".sys",
  ];

  const lower = name.toLowerCase();
  for (const ext of dangerousExtensions) {
    if (lower.endsWith(ext)) return false;
  }

  return true;
}

/**
 * Generate a safe, unique filename for storage.
 */
export function generateSafeFilename(originalName: string): string {
  const ext = originalName.split(".").pop()?.toLowerCase() ?? "bin";
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}.${ext}`;
}