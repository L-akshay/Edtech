# QuranLearn Production Roadmap

> **Status:** Current codebase is a functional demo that needs hardening, workflow completion, and UX polish to be production-ready.
>
> **Constraint:** Stay with public Jitsi (`meet.jit.si`). No JaaS, self-hosted Jitsi, paid SDKs, or custom WebRTC.
>
> **Excluded:** Payments, AI transcription, analytics, recordings.

---

## 1. Executive Summary

The platform has a **solid foundation** — auth, roles, course CRUD, session scheduling, Jitsi integration, attendance tracking, and basic student/teacher dashboards all work. However, it is a **demo, not a product**.

### What's missing for production:
- **Student experience** stops at "enter classroom" — no course detail page, no homework view, no progress tracking
- **Teacher experience** stops at "end class" — no way to post notes, create homework, or review attendance
- **Classroom flow** has no proper waiting room, no student join window, no session lifecycle UX
- **Design system** is inconsistent — some pages use `PremiumCard`, others use `Card`, background styling varies
- **Security** has no rate limiting, no audit logs, no input sanitization on notes/homework content
- **Deployment readiness** has no Sentry, no tests, no backup strategy, no env validation
- **Empty states** exist but are minimal

**The good news:** The schema already has `Attendance`, `Note`, `Homework`, `HomeworkSubmission`. The auth system is solid with DB-fresh authorization. The Jitsi integration works. You can ship v1 in 4-6 weeks of focused work.

---

## 2. Current State Assessment

### ✅ Authentication
| Area | Status | Notes |
|------|--------|-------|
| Login/Register | ✅ Works | Auth.js v5 with credentials provider |
| Password reset | ✅ Works | Token-based, email sending |
| Session management | ✅ Works | DB-fresh user on every sensitive check |
| Role enforcement | ✅ Solid | `requireRole()`, `requireAdmin()`, `requireTeacher()`, `requireStudent()` helpers |
| Role system | ✅ Solid | SUPER_ADMIN, ADMIN, TEACHER, STUDENT |

### ✅ Admin
| Area | Status | Notes |
|------|--------|-------|
| User management | ✅ Works | CRUD, create/edit/delete users |
| Enrollment management | ✅ Works | CRUD with manual enrollments |
| Settings | ✅ Basic | Page exists |

### ⚠️ Teacher
| Area | Status | Notes |
|------|--------|-------|
| Dashboard | ✅ Works | Stats cards, upcoming sessions, recent enrollments |
| Course management | ✅ Works | Create, edit, publish courses |
| Session scheduling | ✅ Works | Create sessions with Jitsi room generation |
| **Post notes/homework** | ❌ **Missing** | No UI to create notes or homework after class |
| **Attendance review** | ❌ **Missing** | No page to view attendance per session |
| **Student list** | ❌ Minimal | Page exists but shows no engagement data |

### ⚠️ Student
| Area | Status | Notes |
|------|--------|-------|
| Dashboard | ✅ Works | Stats, next class, courses list, upcoming classes |
| Courses list | ✅ Works | Shows enrolled courses with attendance count |
| **Course detail page** | ❌ **Missing** | `/student/courses/[id]` route doesn't exist |
| Schedule view | ✅ Works | Grouped by Today/Tomorrow/This week/Later, course filter |
| Notes view | ✅ Works | Reads notes with visibility scoping, course filter |
| **Settings page** | ⚠️ Basic | Form exists but no profile photo upload, no password change |
| **Homework view** | ❌ **Missing** | No page to see homework or submit |

### ⚠️ Classroom
| Area | Status | Notes |
|------|--------|-------|
| Jitsi embedding | ✅ Works | Dynamic import, config overrides |
| Teacher Start/End | ✅ Works | Server actions with auth checks |
| Join/Leave tracking | ✅ Works | Upsert attendance, sendBeacon for leave |
| **Waiting room for students** | ❌ **Missing** | Students go straight to Jitsi, no pre-join screen |
| **Student pre-join window** | ❌ **Missing** | No "you're about to join" interstitial |
| **Session ended UX** | ⚠️ Partial | Teacher sees ended screen, student gets nothing |
| **Responsive layout** | ⚠️ Partial | Fixed height Jitsi container, may break on small screens |

### ✅ Database Schema (Already Has)
| Model | Status | Purpose |
|-------|--------|---------|
| User | ✅ | Full user with role, timezone, avatar |
| Course | ✅ | With type, level, pricing, publishing |
| Enrollment | ✅ | With status + expiry |
| ClassSession | ✅ | With lifecycle + Jitsi room |
| Attendance | **✅ Ready** | PRESENT/LATE/ABSENT, joinedAt/leftAt/duration |
| Note | **✅ Ready** | Visibility scoping, file URL support |
| Homework | **✅ Ready** | Title, description, due date |
| HomeworkSubmission | **✅ Ready** | Content, file URL, grade, feedback |

### ❌ Missing Security
- **No rate limiting** on auth endpoints, classroom actions, notes/homework creation
- **No audit logging** for admin actions, session lifecycle changes
- **No input sanitization** on note content (accepts raw markdown)
- **No CSRF protection** beyond Next.js built-in (needs review)
- **No env validation** at startup
- **No Sentry/error monitoring**
- **No automated tests**

### ❌ Missing UX/Product
- **No consistent design system** — mixed use of `Card` vs `PremiumCard`, varied background styling
- **No loading skeletons** on dashboard pages
- **No toast feedback** for many server actions
- **No responsive polish** on classroom page
- **No "my profile" page** for users to update name/password
- **No notification system** — email or in-app

---

## 3. Biggest Blockers to Production

1. **No student course detail page** — students can't see course content beyond a title
2. **No teacher notes/homework workflow** — class ends and there's no follow-up
3. **No waiting room / join flow** — students jump straight into Jitsi with no pre-join UX
4. **No rate limiting** — auth endpoints and classroom actions are unprotected
5. **Inconsistent design** — feels like multiple apps stitched together
6. **No error monitoring** — you won't know when things break in production
7. **No tests** — every deploy is a leap of faith

---

## 4. Recommended Phase Order

```
Phase A — Design System Lock          (Week 1)
Phase B — Complete Student Portal     (Week 2)
Phase C — Production Classroom        (Week 2-3)
Phase D — Attendance System           (Week 3)
Phase E — Notes + Homework            (Week 3-4)
Phase F — Notifications               (Week 4)
Phase G — Production Hardening        (Week 4-5)
```

**Total: ~5 weeks for a shippable v1.**

---

## 5. Detailed Phase Breakdown

---

### Phase A — Design System Lock (Week 1)

**Objective:** Make the app feel like one product, not a prototype.

**Why it matters:** Users judge quality by visual consistency. Currently the dashboard uses different card styles, background colors, and button variants across pages.

**Exact features:**
- Define and enforce a design token system (colors, spacing, border radius, shadows)
- Audit all dashboard pages and replace mixed `Card`/`PremiumCard` usage with a single styled card component
- Ensure `AppBackground` renders consistently behind all dashboard pages
- Standardize button usage: `btn-dark` for primary CTAs, `variant="outline"` for secondary, `variant="destructive"` for danger
- Create a `DashboardSection` wrapper with consistent padding, spacing, typography
- Add loading skeleton variants (use `Skeleton` component from shadcn) for all dashboard pages
- Responsive audit: ensure all dashboard pages work on tablet/mobile

**Affected routes:**
- All dashboard layouts and pages
- `DashboardShell`, `DashboardHeader`, `Sidebar`
- `AppBackground`

**Database changes:** None

**New components:**
- `DesignTokens` — a central theme definition (can be CSS vars in `globals.css`)
- `LoadingSkeleton` variants for dashboard, courses list, schedule, notes

**Server actions/API routes needed:** None

**Security considerations:** None

**Acceptance criteria:**
- All dashboard pages use the same card background, border radius, shadow
- All primary CTAs use `btn-dark` class
- No visual "jump" when navigating between dashboard pages
- Mobile layouts don't overflow or look broken

**Estimated complexity:** Low (2-3 days)

**Dependencies:** None

**Risks:** None

---

### Phase B — Complete Student Portal (Week 2)

**Objective:** Give students a full view of their education — course content, session history, homework, and profile.

**Why it matters:** Right now students see "you're enrolled" and a schedule. They can't see course details, past sessions, homework, or their profile. This makes the product feel incomplete.

**Exact features:**

1. **Course detail page** (`/student/courses/[courseId]`)
   - Course title, description, teacher info
   - List of all sessions for this course (past + upcoming)
   - Attendance summary (X/Y sessions attended)
   - Notes specific to this course
   - Homework for this course (if any)
   - "Enter classroom" button for upcoming/live sessions

2. **Student settings page** (`/student/settings`)
   - Name, email display
   - Timezone selector (already in DB)
   - Password change
   - Avatar upload (optional — can be later)

3. **Student notes page enhancement**
   - Add session context to each note
   - Allow students to create private notes for themselves

4. **Loading states on all student pages**
   - Use Suspense boundaries with skeleton fallbacks

**Affected routes:**
- `src/app/(dashboard)/student/courses/[courseId]/page.tsx` (new)
- `src/app/(dashboard)/student/settings/page.tsx` (enhance)
- `src/app/(dashboard)/student/notes/page.tsx` (enhance)

**Database changes:** None needed

**New components:**
- `StudentCourseDetail` — full course detail with session list
- `StudentSettingsForm` — enhance existing, add password change
- `LoadingSkeleton` for course detail

**Server actions/API routes needed:**
- `changePassword` server action (validate old password, hash new)

**Security considerations:**
- `requireEnrollment()` must verify the student is enrolled in the course
- Password change must validate current password before accepting new

**Acceptance criteria:**
- Student can click a course and see all sessions, attendance, notes
- Student can update timezone and change password
- All pages show loading state while data fetches
- Empty states are clear and helpful

**Estimated complexity:** Medium (3-4 days)

**Dependencies:** Phase A (design consistency)

**Risks:** None

---

### Phase C — Production Classroom Workflow (Week 2-3)

**Objective:** Create a real classroom flow with waiting room, join window, session lifecycle, and proper UX wrapper.

**Why it matters:** Currently students go straight to Jitsi. There's no "class is starting soon" experience, no moderation, no way to handle late arrivals or early departures gracefully. Teachers need control over when the class is accessible.

**Exact features:**

1. **Waiting room component** (pre-join for students)
   - Shows session title, course name, teacher name, scheduled time
   - "Join Class" button that becomes active 15 minutes before start or when teacher starts class
   - Countdown timer if too early
   - "Class hasn't started yet" message if before window
   - The `WaitingRoom.tsx` component already exists — integrate it into the classroom flow

2. **Join window** (student pre-Jitsi interstitial)
   - Check audio/video permissions
   - Show "you're about to join" with session info
   - Confirm button to enter Jitsi
   - This replaces the immediate Jitsi load for students

3. **Student "class ended" experience**
   - When teacher ends class or session end time passes, show ended screen
   - Redirect to course detail or dashboard
   - Show attendance summary (duration joined, present/late)

4. **Teacher controls enhancement**
   - "Start Class" shows a confirmation dialog (avoid accidental starts)
   - "End Class" shows a confirmation dialog
   - Teacher can see who has joined (student list in real-time, poll attendance endpoint)

5. **Jitsi layout polish**
   - Responsive height (not fixed `calc(100vh - 220px)`)
   - Better mobile handling
   - Fullscreen toggle
   - Connection status indicator

**Affected routes:**
- `src/app/(dashboard)/classroom/[sessionId]/page.tsx`
- `src/components/classroom/ClassroomClient.tsx` (major refactor)
- `WaitingRoom.tsx` (integration)

**Database changes:** None needed (attendance schema already supports this)

**New components:**
- `JoinInterstitial` — pre-Jitsi audio/video check screen
- `StudentEndedScreen` — post-class screen for students
- `ParticipantList` — shows who has joined (poll attendance periodically)
- `ConfirmDialog` — confirmation before Start/End class

**Server actions/API routes needed:**
- `getSessionAttendance` — returns list of students who joined (for teacher's participant list)
- `getClassroomStatus` — poll for session status changes (student waiting room)

**Security considerations:**
- Only enrolled students can access `/classroom/[sessionId]`
- Only the assigned teacher can start/end the session
- Session status transitions must be validated server-side (already done in `startSession`/`endSession`)

**Acceptance criteria:**
- Student sees a waiting room before class, not raw Jitsi
- Student cannot join before the 15-minute window (or teacher starts)
- Teacher can see who has joined during class
- Class ends gracefully for both teacher and student
- Mobile layout is usable

**Estimated complexity:** High (4-5 days)

**Dependencies:** Phase A (design for waiting room)

**Risks:**
- Jitsi `prejoinPageEnabled: false` may affect audio permissions — test thoroughly
- Polling for status may add DB load — keep interval at 30s+

---

### Phase D — Attendance System (Week 3)

**Objective:** Give teachers a proper attendance view per session. Mark absent students. Track lateness and duration.

**Why it matters:** Attendance is already tracked in DB, but teachers have no way to see it. The data is invisible.

**Exact features:**

1. **Teacher attendance view** (`/teacher/sessions/[sessionId]/attendance`)
   - Table showing all enrolled students for the course
   - Columns: Name, Status (Present/Late/Absent), Joined At, Left At, Duration
   - Teacher can manually mark absent students as ABSENT (if they never joined)
   - Students who never joined are shown as "No record" (not automatically absent — teacher marks them)
   - Export to CSV (simple)

2. **Attendance summary on teacher dashboard**
   - Show attendance rate for recent sessions

3. **Attendance highlighting in student course detail**
   - Show per-session attendance with color coding: green (present), yellow (late), red (absent)

**Affected routes:**
- `src/app/(dashboard)/teacher/sessions/[sessionId]/attendance/page.tsx` (new or enhance)

**Database changes:** None needed

**New components:**
- `AttendanceTable` — sortable table of attendance records
- `AttendanceBadge` — color-coded status badge

**Server actions/API routes needed:**
- `markAttendance` — allow teacher to set ABSENT status
- `exportAttendanceCsv` — generate CSV

**Security considerations:**
- Only the course teacher can view/edit attendance
- Once session is COMPLETED, attendance should be locked (no further edits)

**Acceptance criteria:**
- Teacher sees attendance per session with all enrolled students
- Teacher can mark absent students
- Student sees their attendance per session on course detail page
- CSV export works

**Estimated complexity:** Low-Medium (2 days)

**Dependencies:** Phase C (classroom flow)

**Risks:** None

---

### Phase E — Notes + Homework (Week 3-4)

**Objective:** Teachers can post notes and homework after class. Students can view and submit homework.

**Why it matters:** This is the core educational workflow. Without it, class is a one-time event with no follow-up.

**Exact features:**

1. **Teacher: Create notes** (in session detail or teacher dashboard)
   - Rich text editor (or simple markdown editor)
   - Attach files (PDF, images) — upload to Supabase storage or local uploads
   - Set visibility: Private, Course, Public
   - Notes can be linked to a specific session or course

2. **Teacher: Create homework** (in session detail)
   - Title, description, due date
   - Attach files
   - Visible to enrolled students

3. **Student: View homework** (`/student/homework` or integrated into course detail)
   - List of homework assignments
   - Status: pending, submitted, graded
   - Due date highlighting (overdue = red)

4. **Student: Submit homework**
   - Text input or file upload
   - One submission per homework (can update until due date)

5. **Teacher: Grade homework** (in session detail or homework list)
   - View submissions
   - Add grade (A-F, percentage, or custom)
   - Add feedback text
   - Mark as reviewed

**Affected routes:**
- `/teacher/sessions/[sessionId]/notes` (new)
- `/teacher/sessions/[sessionId]/homework` (new)
- `/teacher/homework` (new — list all homework across courses)
- `/student/homework` (new)
- `/student/homework/[homeworkId]` (new — submission form)

**Database changes:** None needed (schema already has `Note`, `Homework`, `HomeworkSubmission`)

**New components:**
- `NoteEditor` — markdown or rich text editor for notes
- `HomeworkForm` — create homework with title, description, due date, file
- `HomeworkCard` — student-facing homework card with status
- `HomeworkSubmissionForm` — student submission form
- `GradingPanel` — teacher-facing grade + feedback UI
- `FileUpload` — reusable file upload component (Supabase storage or `public/uploads`)

**Server actions/API routes needed:**
- `createNote` — server action
- `createHomework` — server action
- `submitHomework` — server action
- `gradeHomework` — server action
- `uploadFile` — server action (store to disk or Supabase storage)

**Security considerations:**
- Only teachers can create notes/homework
- Only enrolled students can view homework and submit
- File uploads need size limits and type validation (no exe, no scripts)
- Content needs sanitization (XSS prevention in markdown rendering)

**Acceptance criteria:**
- Teacher can create a note with title, content, and file attached
- Teacher can create homework with due date
- Student sees homework on their dashboard
- Student can submit homework text/file
- Teacher can see submissions and add grade/feedback
- File uploads are validated (max 10MB, safe types only)

**Estimated complexity:** High (5-6 days)

**Dependencies:** Phase C (classroom flow), Phase D (attendance)

**Risks:**
- File upload storage strategy needs decisions (local disk vs Supabase Storage)
- Markdown rendering needs XSS sanitization (use `rehype-sanitize` or similar)

---

### Phase F — Notifications (Week 4)

**Objective:** Send basic email notifications for class reminders, enrollment confirmations, and homework alerts.

**Why it matters:** Students will miss classes if there's no reminder. This is table stakes for an EdTech product.

**Exact features:**

1. **Class reminder emails**
   - Send 1 hour before scheduled class
   - Include: class title, course name, teacher name, link to join
   - Use cron job or Vercel Cron Jobs (if deployed on Vercel)

2. **Enrollment confirmation email**
   - Sent when admin enrolls a student (or student enrolls themselves)
   - Include: course name, schedule info, next steps

3. **Homework reminder email**
   - Send 24 hours before homework due date
   - Include: homework title, course name, due date, link to submit

4. **Class ended notification** (optional for v1)
   - "Notes/homework available" email after class ends

**Affected routes:** None (cron-based, or triggered from server actions)

**Database changes:**
- `NotificationLog` table (optional — for tracking sent notifications)

```prisma
model NotificationLog {
  id        String   @id @default(cuid())
  userId    String
  type      String   // "CLASS_REMINDER" | "ENROLLMENT_CONFIRM" | "HOMEWORK_REMINDER"
  channel   String   // "EMAIL" | later "WHATSAPP"
  recipient String   // email address or phone
  sentAt    DateTime @default(now())
  status    String   // "SENT" | "FAILED"
  error     String?

  @@index([userId])
  @@index([type])
  @@index([sentAt])
}
```

**New components:** None

**Server actions/API routes needed:**
- `sendClassReminders` — cron endpoint (check sessions starting in ~1 hour)
- `sendHomeworkReminders` — cron endpoint (check homework due in ~24 hours)
- `sendEnrollmentConfirmation` — called from enrollment creation action

**Security considerations:**
- Cron endpoints must be protected (secret key, not publicly accessible)
- Email sending must be rate-limited to avoid being blocked by email provider
- Use existing `email.ts` lib

**Acceptance criteria:**
- Students receive email 1 hour before class
- Students receive email when enrolled
- Students receive email 24 hours before homework deadline
- Email templates are branded and include clear CTAs

**Estimated complexity:** Medium (2-3 days)

**Dependencies:** Phase B (enrollment), Phase E (homework)

**Risks:**
- Email deliverability (need proper SPF/DKIM/DMARC setup)
- Cron job infrastructure (Vercel Cron, or a simple `setTimeout` in a serverless function)

---

### Phase G — Production Hardening (Week 4-5)

**Objective:** Make the app secure, observable, and deployable with confidence.

**Why it matters:** Without rate limiting, the app can be abused. Without Sentry, you won't know about crashes. Without tests, every deploy risks regressions.

**Exact features:**

1. **Rate limiting**
   - Apply rate limiting to: login, register, password reset, classroom actions, notes creation, homework submission
   - Use PostgreSQL-based rate limiting (the `rate-limit.ts` file already exists — finalize and apply)
   - Or use Vercel KV / Upstash Redis if available

2. **Audit logging**
   - Log key events: user creation, role changes, session start/end, enrollment changes, notes/homework creation
   - `AuditLog` table
   - Simple: event type, user ID, target ID, metadata (JSON), timestamp

3. **Sentry/error monitoring**
   - Set up Sentry for Next.js
   - Capture server actions errors, API route errors, unhandled client errors
   - Integrate with `Sentry.captureException()` in catch blocks

4. **Environment validation**
   - Validate all required env vars at app startup (use `zod` schema)
   - Fail fast if `DATABASE_URL`, `AUTH_SECRET`, `RESEND_API_KEY` etc. are missing

5. **Automated tests**
   - Write critical path tests:
     - Auth: login, register, password reset
     - Authorization: student can't access teacher routes, etc.
     - Classroom: start/end session flow
     - Attendance: join/leave tracking
   - Use Vitest + Playwright or similar
   - Focus on integration tests for server actions (most critical)

6. **Backup strategy**
   - Scheduled Supabase Postgres backups (point-in-time recovery)
   - Document backup/restore process in README

7. **Deployment checklist**
   - Document production env vars
   - Document build/deploy steps
   - Add health check endpoint: `GET /api/health` — returns DB connectivity, env check
   - Add proper `next.config.ts` for production (image domains, etc.)

**Database changes:**
```prisma
model AuditLog {
  id         String   @id @default(cuid())
  userId     String?
  eventType  String   // "SESSION_START" | "SESSION_END" | "USER_CREATED" | "ENROLLMENT_CHANGED" etc.
  targetId   String?  // the ID of the affected resource
  metadata   Json?    // flexible context
  ipAddress  String?
  createdAt  DateTime @default(now())

  @@index([userId])
  @@index([eventType])
  @@index([createdAt])
}
```

**New components:** None

**Server actions/API routes needed:**
- `GET /api/health` — health check endpoint
- Audit logging should be a lib function, not a separate route

**Security considerations:**
- Rate limiting must not block legitimate users — tune thresholds carefully
- Audit logs must not log sensitive data (no passwords, no tokens)
- Sentry DSN should be an env var, not hardcoded

**Acceptance criteria:**
- Login rate-limited to 5 attempts per minute per IP
- All critical events logged to AuditLog
- Sentry captures errors in production
- App fails to start if critical env vars are missing
- At least 10 integration tests pass for critical paths
- Health endpoint returns 200 with DB status
- Backup documented

**Estimated complexity:** Medium-High (4-5 days)

**Dependencies:** All previous phases

**Risks:**
- Rate limiting may block legitimate users if too aggressive — use conservative limits initially
- Tests require test DB setup — document how to run them

---

## 6. Database Roadmap

### Current Schema Health

The existing schema is **surprisingly complete**. The original architect planned ahead well.

| Model | Status | Action |
|-------|--------|--------|
| User | ✅ Stable | No changes needed |
| PasswordResetToken | ✅ Stable | No changes needed |
| Course | ✅ Stable | No changes needed |
| Enrollment | ✅ Stable | No changes needed |
| ClassSession | ✅ Stable | No changes needed |
| Attendance | ✅ Ready | Already has all fields |
| Note | ✅ Ready | Already has visibility, fileUrl |
| Homework | ✅ Ready | Already has dueDate |
| HomeworkSubmission | ✅ Ready | Already has grade, feedback |
| Payment | ✅ Stable | Excluded from this roadmap |

### New Tables Needed

#### AuditLog (Phase G)

```prisma
model AuditLog {
  id         String   @id @default(cuid())
  userId     String?
  eventType  String   // "SESSION_START" | "SESSION_END" | "USER_CREATED" | etc.
  targetId   String?
  metadata   Json?
  ipAddress  String?
  createdAt  DateTime @default(now())

  @@index([userId])
  @@index([eventType])
  @@index([createdAt])
}
```

**Purpose:** Track who did what and when. Critical for compliance, debugging, and security.
**Why now:** Without audit logs, you can't investigate issues or security incidents.

#### NotificationLog (Phase F)

```prisma
model NotificationLog {
  id        String   @id @default(cuid())
  userId    String
  type      String   // "CLASS_REMINDER" | "ENROLLMENT_CONFIRM" | "HOMEWORK_REMINDER"
  channel   String   // "EMAIL"
  recipient String
  sentAt    DateTime @default(now())
  status    String   // "SENT" | "FAILED"
  error     String?

  @@index([userId])
  @@index([type])
  @@index([sentAt])
}
```

**Purpose:** Track notification delivery. Prevent duplicate sends.
**Why now:** Essential for email reminders. Helps debug deliverability issues.

### Schema Changes to Existing Tables

- **Homework.fileUrl** — Teacher can attach files to homework (add optional field)
- **HomeworkSubmission.fileUrl** — Already exists ✓
- **ClassSession.startedAt/endedAt** — Already exists ✓
- **Attendance** — Already has all fields ✓

---

## 7. Classroom Roadmap (Public Jitsi)

### What Public Jitsi Can Handle

- **Up to ~75 participants** in a room (meet.jit.si limit)
- Audio/video streaming
- Chat
- Screen sharing
- Interface config overrides (disable invite, disable welcome page, etc.)

### What Public Jitsi Cannot Handle

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| No moderator API | Teacher can't mute/kick students from within our app | Use Jitsi's built-in moderator features (teacher joins first, sets room as moderated) |
| No custom branding | Meet.jit.si logo and watermark visible | Accept this for v1. Future: self-hosted Jitsi |
| No recording | Can't record classes | Excluded from roadmap anyway |
| Shared domain for all rooms | Anyone with room name can join | Use UUID room names (you already do via `jitsiRoom` field) |
| No analytics | Can't track connection quality | Accept for v1 |
| Rate limiting | Jitsi may throttle if abused | Spread sessions across different room prefixes |

### How to Handle the Moderator Issue

1. **Teacher joins first** — Teacher clicks "Start Class" which sets status to LIVE. Teacher's Jitsi loads. Students see waiting room.
2. **Teacher sets room as moderated** via Jitsi's built-in UI (click the three dots → "Moderate this room")
3. **Students join after** — The Jitsi room is open, but teacher can admit/deny via Jitsi's lobby feature
4. **Consequence:** Teacher needs to manually admit students from Jitsi's lobby. This is acceptable for v1.

### Attendance Tracking Despite Public Jitsi Limitations

Current approach works:
- `recordJoin()` fires on component mount → upserts attendance with PRESENT/LATE
- `sendBeacon()` on page unload → records leave
- When teacher ends class → all open attendance records finalized

**One gap:** If student closes browser without triggering `beforeunload` (e.g., tab crash, power loss), leave won't be recorded. Mitigation: teacher can manually mark attendance on the attendance page.

### Student Waiting Room Flow (Phase C)

```
Student clicks "Enter Classroom"
  ↓
[Waiting Room] — shows session info, "Waiting for class to start" message
  ↓ (when class is LIVE or within 15-min window)
[Join Interstitial] — "You're about to join, make sure audio/video works"
  ↓ (student clicks "Join")
[Jitsi Meeting loads]
  ↓
Student is in class
  ↓ (teacher ends class or end time passes)
[Class Ended screen] — shows attendance summary, link to notes
```

### What NOT to Build Yet

- Custom Jitsi backend
- Recording/download
- Advanced moderation (mute/kick from our UI)
- Virtual backgrounds
- Breakout rooms
- Live streaming

---

## 8. UX/Product Roadmap

### Student Flow (Target State)

```
Student logs in
  ↓
Sees dashboard with: next class, active courses, upcoming sessions, attendance count
  ↓
Clicks "Enter Classroom" (15 min before or when LIVE)
  ↓
Waiting room — "Your class starts soon"
  ↓
Join window — confirm audio/video
  ↓
Live class (Jitsi embedded)
  ↓
Class ends → redirected to course detail
  ↓
Sees notes posted by teacher
  ↓
Sees homework assignment
  ↓
Submits homework
  ↓
Checks grade/feedback later
```

### Teacher Flow (Target State)

```
Teacher logs in
  ↓
Sees dashboard: today's classes, active students, upcoming sessions
  ↓
Clicks "Start Class" (confirmation dialog)
  ↓
Waiting room overlay on Jitsi until ready
  ↓
Class is LIVE → students can join
  ↓
During class: see who joined, manage Jitsi
  ↓
Clicks "End Class" (confirmation dialog)
  ↓
Redirected to session detail
  ↓
Reviews attendance → marks absent students
  ↓
Posts notes for this session
  ↓
Creates homework with due date
  ↓
Later: views submissions, grades, provides feedback
```

### UX Principles

1. **Every action has feedback** — toast on success/failure, nothing happens silently
2. **Every empty state is helpful** — not just "No data" but "No homework yet. Your teacher will post homework here after class."
3. **Every page loads fast** — use Suspense + skeletons, avoid waterfalls
4. **Every page works on mobile** — teachers may use phones
5. **Navigation is clear** — sidebar highlights current page, breadcrumbs on detail pages

### Design Tokens to Standardize

| Token | Current | Target |
|-------|---------|--------|
| Card background | Mixed (bg-card, white, PremiumCard) | `bg-card` with consistent shadow |
| Border radius | Mixed (rounded-lg, rounded-2xl, rounded-xl) | `rounded-xl` for cards, `rounded-lg` for inputs |
| Primary button | Mixed (btn-dark, button, some custom) | `btn-dark` for all primary |
| Dashboard padding | Mixed (p-4, p-6, p-8) | `p-4 lg:p-6` consistent |
| Heading styles | Mixed (text-2xl, text-3xl, font-bold) | `text-3xl font-bold tracking-tight` for page titles |
| Secondary text | `text-muted-foreground` ✓ | Already consistent |

---

## 9. Security Hardening Roadmap

| Area | Current State | Target | Phase |
|------|---------------|--------|-------|
| Rate limiting | File exists but not applied | Apply to auth + classroom + content creation | G |
| Audit logging | Not implemented | Log all critical events | G |
| Input sanitization | None on notes/homework | Sanitize markdown content | E |
| File upload validation | Not implemented | Size limits + type whitelist | E |
| Env validation | None | Zod schema at startup | G |
| Error monitoring | None | Sentry | G |
| Tests | None | Integration tests for critical paths | G |
| CSRF | Next.js built-in | Verify `server-only` usage correct | G |
| Session management | DB-fresh user ✓ | Already good — no changes | — |
| Authorization helpers | `requireRole()` etc. ✓ | Already good — no changes | — |
| Password hashing | bcrypt ✓ | Already good — no changes | — |
| Jitsi room names | UUID ✓ | Already good — no changes | — |

### Rate Limiting Strategy

```typescript
// Apply to:
const limits = {
  login:        { window: 60, max: 5 },    // 5 attempts per minute
  register:     { window: 3600, max: 3 },  // 3 per hour
  passwordReset:{ window: 3600, max: 2 },  // 2 per hour
  createNote:   { window: 60, max: 10 },   // 10 per minute
  createHomework:{window: 60, max: 5 },    // 5 per minute
  submitHomework:{window: 60, max: 3 },    // 3 per minute
}
```

### Audit Log Events to Track

```
USER_CREATED, USER_UPDATED, USER_DELETED
SESSION_STARTED, SESSION_ENDED, SESSION_CANCELLED
ENROLLMENT_CREATED, ENROLLMENT_UPDATED, ENROLLMENT_CANCELLED
NOTE_CREATED, NOTE_UPDATED
HOMEWORK_CREATED, HOMEWORK_GRADED
LOGIN_FAILED, PASSWORD_RESET
```

---

## 10. Final "What to Build Next" Recommendation

### If you have 1 week: Ship Phase A + B (minimum viable student experience)
- Lock design system
- Build student course detail page
- Add loading states
- This gives students a complete view of their education

### If you have 2 weeks: Add Phase C + D (classroom + attendance)
- Waiting room / join flow
- Teacher attendance view
- This gives teachers basic tools to run classes

### If you have 3 weeks: Add Phase E (notes + homework)
- Complete the educational workflow
- Teachers can post follow-up material
- Students can submit homework

### If you have 4-5 weeks: Add Phase F + G (notifications + hardening)
- Email reminders
- Rate limiting
- Sentry
- Tests
- Deployment

### Recommended order:
```
Weeks 1-2: Phase A (Design) + Phase B (Student Portal)
Weeks 2-3: Phase C (Classroom) + Phase D (Attendance)
Weeks 3-4: Phase E (Notes + Homework)
Weeks 4-5: Phase F (Notifications) + Phase G (Hardening)
```

**Ship a production-quality v1 by week 5.**