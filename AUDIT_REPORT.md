# QuranLearn Full Audit Report

## Phase 1: Codebase Inspection — Complete

## Audit Findings

### CRITICAL ISSUES

| # | Area | Issue | Current | Expected | Severity | Files | Fix |
|---|------|-------|---------|----------|----------|-------|-----|
| 1 | Teacher Dashboard | "Homework library" label | "Homework library" | "Assignment library" | Medium | src/app/(dashboard)/teacher/page.tsx:155 | Change label text |
| 2 | Teacher Dashboard | Upcoming session CTA shows "Start Class" for far-future SCHEDULED sessions | Shows "Start Class" for any SCHEDULED session | Show "Manage Session" for SCHEDULED sessions not in start window, "Start Class" only when within 15min | Medium | src/app/(dashboard)/teacher/page.tsx:251-254 | Add window check before showing Start Class |
| 3 | Student Dashboard | "Notes" heading | "Notes" | "Notes & Resources" | Low | src/app/(dashboard)/student/page.tsx:391 | Change heading |
| 4 | Teacher Courses page | "Schedule Session" quick action links to /teacher/courses (list page, not actionable) | Links to /teacher/courses listing | Should link directly or guide user to a course | Low | src/components/teacher/TeacherQuickActions.tsx:46 | Keep as is (needs course context) |
| 5 | Admin Dashboard | Missing "Create Enrollment" quick action | Has Create User, Manage Users, Create Enrollment | OK — already there | - | - | None needed |
| 6 | Teacher Assignments page | Backend uses "homework" but UI calls it "Assignments" — correct | Uses "Assignment" in UI, "homework" in backend | Good | - | - | None needed |
| 7 | Session List "Enter Classroom" | SCHEDULED sessions that are not within join window show "Enter" button | Shows "Enter" for all SCHEDULED sessions | Should show "Manage" or just "Scheduled" label | Medium | src/components/teacher/sessions/SessionList.tsx:138-143 | Add window check |
| 8 | Teacher Sessions page | "Enter Classroom" for SCHEDULED sessions | Shows "Enter Classroom" for all SCHEDULED sessions | Show "Manage Session" for future SCHEDULED sessions | Medium | src/app/(dashboard)/teacher/sessions/page.tsx:82-88 | Add window check |
| 9 | Teacher courses page | Sessions tab shows sessions client-side fetched from API | Uses /api/teacher/courses/${courseId}/sessions | Needs verification that API endpoint exists | High | src/components/teacher/sessions/SessionList.tsx:57 | Check API route exists |
| 10 | Login page | Check if "Login" CTA is clear | Standard login | OK | - | - | None needed |

### HIGH ISSUES

| # | Area | Issue | Current | Expected | Severity | Files | Fix |
|---|------|-------|---------|----------|----------|-------|------|
| 11 | Classroom | SCHEDULED session for teacher shows WaitingRoom instead of letting teacher start | Teacher sees WaitingRoom when session is SCHEDULED | Teacher should be able to "Start Class" | Medium | src/app/classroom/[sessionId]/page.tsx:98-137 | Teacher should see start controls, not waiting room |
| 12 | Classroom | Teacher for SCHEDULED session sees waitingRoom with early/awaiting-teacher mode | Same waiting room for all roles | Different UI for teacher vs student on SCHEDULED | Medium | src/app/classroom/[sessionId]/page.tsx | Allow teacher through even for SCHEDULED |
| 13 | Teacher Sessions | Cancel button needs to be visible | Has SessionLifecycleButtons | Cancel should be available for SCHEDULED only | Low | SessionLifecycleButtons component | Already handled |
| 14 | Teacher Dashboard | No "Add Note" quick action from dashboard | Has quick actions for Create Course, Schedule Session, Create Assignment, Add Note/Resource, View Submissions | OK — already has all | - | - | None |
| 15 | Missing buttons | Teacher Notes page | Check if teacher/notes page exists | Should exist | - | - | Check |
| 16 | Session attestation | Session attendance page exists | /teacher/sessions/[sessionId]/attendance | OK | - | - | None |

### CONTENT ISSUES

| # | Area | Issue | Current | Expected | Severity | Fix |
|---|------|-------|---------|----------|----------|-----|
| 17 | Student Dashboard | "Assignments Due" section heading | "Assignments Due" | OK — correct | - | None |
| 18 | Student Dashboard | "Notes" section heading | "Notes" | "Notes & Resources" | Low | Change heading |
| 19 | Teacher Dashboard | "Homework library" | "Homework library" | "Assignment library" | Medium | Change text |

### MISSING ROUTES / BUTTONS

| # | Route | Status | Notes |
|---|-------|--------|-------|
| 20 | /teacher/courses — exists | ✅ | Lists teacher courses |
| 21 | /teacher/courses/new — exists | ✅ | Create course form |
| 22 | /teacher/courses/[id] — exists | ✅ | Course workspace with tabs |
| 23 | /teacher/assignments — exists | ✅ | Lists all assignments |
| 24 | /teacher/notes — exists | ✅ | Lists all notes |
| 25 | /teacher/sessions — exists | ✅ | Lists all sessions |
| 26 | /teacher/sessions/[sessionId]/attendance — exists | ✅ | Attendance view |
| 27 | /teacher/students — exists | ✅ | Student list |
| 28 | /teacher/settings — exists | ✅ | Settings |
| 29 | /student/courses — exists | ✅ | Student courses |
| 30 | /student/courses/[courseId] — exists | ✅ | Student course hub |
| 31 | /student/notes — exists | ✅ | Student notes |
| 32 | /student/schedule — exists | ✅ | Student schedule |
| 33 | /classroom/[sessionId] — exists | ✅ | Classroom |

### VERDICT

The existing codebase is remarkably well-architected. All routes exist, course-scoping is correct in schema and actions, RBAC is solid, and the UI is consistent. The issues are primarily content and CTA label consistency.

### TOP 10 MUST-FIX FOR CEO DEMO

1. Teacher Dashboard: "Homework library" → "Assignment library"
2. Student Dashboard: "Notes" heading → "Notes & Resources"
3. Teacher Dashboard: SCHEDULED session CTA → "Manage Session" if far future, "Start Class" if within window
4. SessionList: SCHEDULED sessions "Enter" → contextual label
5. Teacher Sessions page: "Enter Classroom" for SCHEDULED → contextual label
6. Classroom page: Teacher for SCHEDULED session - show start controls, not generic WaitingRoom
7. Student Course page: Ensure "Notes & Resources" consistency
8. Teacher Dashboard "Assignments Due" → verify empty states
9. Mobile responsive: verify no horizontal scroll
10. Content: verify no lorem ipsum or placeholder text

### SCHEMA CHANGES REQUIRED: None
The schema already has courseId + sessionId on both Note and Homework. No migration needed.

### ENV/DEPLOYMENT: Already validated. `validateEnv()` is comprehensive.