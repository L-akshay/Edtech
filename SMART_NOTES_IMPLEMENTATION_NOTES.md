# QuranLearn Smart Notes Architecture

## Decision

Use a new `SmartNote` model instead of reusing `Note`.

Existing `Note` is good for teacher-authored markdown resources, but it has no review status, no structured generated JSON, and no protected source transcript field. Reusing it would risk exposing AI drafts through the existing `COURSE`/`PUBLIC` student note queries. A dedicated model keeps teacher-only drafts, source text, and reviewed/published content isolated.

## Access Model

- Teachers can generate, edit, publish, and unpublish Smart Notes only for courses they own. Existing `requireCourseOwnership()` is reused.
- Students can view only `PUBLISHED` Smart Notes for courses where `requireEnrollment()` succeeds.
- Draft Smart Notes, source text, and generated JSON are never queried from public routes or student pages unless the note is published.
- Super admins inherit existing course ownership override behavior where server actions use `requireCourseOwnership()`, but no heavy admin UI is added.

## Storage

- `sourceText`: teacher-provided notes/transcript/summary.
- `generatedContentJson`: validated AI output.
- `editedContentJson`: teacher-reviewed edits. Student UI prefers this when present.
- `status`: `DRAFT` or `PUBLISHED`.

## AI And Safety

- AI lives server-side in `src/lib/ai/smartNotes.ts`.
- Gemini is used only when `GEMINI_API_KEY` exists.
- Missing key returns a teacher-facing configuration error without breaking build/runtime.
- Prompts instruct the model to generate only from teacher-provided source text, avoid fatwas/rulings, and include teacher-review language.
- AI generation is rate-limited with the existing in-memory limiter: 5 generations per teacher per 10 minutes.

## UI Integration

- Teacher course detail gets a `Smart Notes` tab with source input, generation, JSON-backed editing, publish/unpublish controls, and review disclaimer.
- Student course detail gets a `Smart Notes` tab showing only published notes.
- Student session detail also shows published Smart Notes for that session.
