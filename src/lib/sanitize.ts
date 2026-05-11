import "server-only";

/**
 * Strip dangerous HTML/script tags from user input.
 * Preserves safe text formatting while removing XSS vectors.
 */
export function sanitizeHtml(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/on\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/data\s*:\s*text\/html/gi, "")
    .replace(/<iframe\b[^>]*>/gi, "")
    .replace(/<\/iframe>/gi, "")
    .replace(/<embed\b[^>]*>/gi, "")
    .replace(/<object\b[^>]*>/gi, "")
    .replace(/<\/object>/gi, "")
    .replace(/<svg\b[^>]*>/gi, "")
    .replace(/<\/svg>/gi, "")
    .replace(/<math\b[^>]*>/gi, "")
    .replace(/<\/math>/gi, "")
    .replace(/<form\b[^>]*>/gi, "")
    .replace(/<\/form>/gi, "")
    .replace(/<input\b[^>]*>/gi, "")
    .replace(/<textarea\b[^>]*>/gi, "");
}

/**
 * Sanitize markdown-like text content for safe rendering.
 * Preserves markdown syntax but removes dangerous HTML.
 */
export function sanitizeContent(input: string): string {
  return sanitizeHtml(input.trim());
}