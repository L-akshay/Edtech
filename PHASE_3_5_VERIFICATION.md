# Phase 3.5 Verification Checklist

Use this checklist until an automated test framework is added.

## Authorization

- Sign in as a student and confirm `/admin/users` redirects to `/unauthorized`.
- Sign in as a teacher and confirm `/admin/enrollments` redirects to `/unauthorized`.
- Sign in as an admin, change that admin user's DB role to `STUDENT`, then retry an admin user action. It must fail because server actions reload the DB user role.
- Delete a signed-in user from the database, then refresh a dashboard route. It must redirect to `/login`.

## Callback URLs

- Visit `/login?callbackUrl=/student/schedule`, sign in as a student, and confirm redirect stays inside the app.
- Visit `/login?callbackUrl=https://evil.com`, sign in, and confirm redirect falls back to the role dashboard.
- Visit `/login?callbackUrl=//evil.com`, sign in, and confirm redirect falls back to the role dashboard.

## Enrollments

- Sign in as an admin and create an enrollment from `/admin/enrollments/new`.
- Confirm the selected user must have role `STUDENT`.
- Confirm a course assigned to a non-teacher cannot be enrolled.
- Confirm creating the same student/course enrollment twice is rejected.
- Confirm active enrollments appear in the student's dashboard, courses, and schedule.
- Change enrollment status to `CANCELLED` and confirm the student no longer sees the course as active.
- Delete an enrollment and confirm it disappears from `/admin/enrollments`.

## Abuse Protection

- Submit repeated login attempts with the same email and confirm attempts are eventually rejected generically.
- Submit repeated forgot-password requests and confirm the response never reveals whether the email exists.
- Submit repeated contact forms and confirm rate limiting returns HTTP 429.

## Build Gates

- `npx prisma validate`
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
