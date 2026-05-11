# Deployment Checklist

> Use this checklist before every production deployment.

---

## Environment Variables

- [ ] `DATABASE_URL` — valid Postgres connection string
- [ ] `AUTH_SECRET` — at least 32 chars, generated via `openssl rand -base64 32`
- [ ] `RESEND_API_KEY` — valid Resend API key for email sending
- [ ] `FROM_EMAIL` — verified sender email in Resend
- [ ] `NEXT_PUBLIC_APP_URL` — production URL (no trailing slash), starts with `https://`
- [ ] `SENTRY_DSN` — Sentry DSN (optional, but recommended for production)
- [ ] `CRON_SECRET` — required random string for protecting cron endpoints (empty values fail startup)

## Database

- [ ] Run migrations: `npx prisma migrate deploy`
- [ ] Verify indexes: `npx prisma validate`
- [ ] Backups configured (Supabase PITR)
- [ ] Connection pool size appropriate for expected load

## Build

- [ ] TypeScript compiles: `npx tsc --noEmit`
- [ ] Lint passes: `npm run lint`
- [ ] Production build: `npm run build`

## Security

- [ ] Rate limiting applied to all critical routes
- [ ] Audit logging active
- [ ] File upload validation in place
- [ ] Input sanitization on notes/homework/feedback
- [ ] Environment validation passes at startup
- [ ] CORS headers configured if needed
- [ ] Security headers set in `next.config.ts`

## Monitoring

- [ ] Sentry errors route to appropriate channel
- [ ] Health endpoint accessible: `GET /api/health`
- [ ] Cron jobs registered:
  - [ ] Class reminders (runs every hour)
  - [ ] Homework reminders (runs every hour)
- [ ] Cron scheduler sends `Authorization: Bearer $CRON_SECRET` on every cron request

## Cron Jobs

For Vercel deployments, add to `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/cron/class-reminders",
      "schedule": "0 * * * *"
    },
    {
      "path": "/api/cron/homework-reminders",
      "schedule": "0 * * * *"
    }
  ]
}
```

For Supabase scheduled functions, configure via Supabase dashboard.

## Post-Deploy

- [ ] Smoke test: login as student
- [ ] Smoke test: login as teacher
- [ ] Smoke test: login as admin
- [ ] Smoke test: join a classroom
- [ ] Smoke test: health endpoint returns 200
- [ ] Smoke test: email sending works (trigger password reset)
- [ ] Monitor Sentry for errors in first hour

## Rollback Plan

1. Revert the deploy via Vercel dashboard
2. If database migration caused issue, run `npx prisma migrate down` (or restore from backup)
3. Notify users of any downtime via email

## Backup Strategy

- Supabase offers Point-in-Time Recovery (PITR) — enable it
- Manual backup: `pg_dump --no-owner --no-privileges --dbname=$DATABASE_URL > backup.sql`
- Store backups in secure cloud storage
- Test restoration process quarterly
