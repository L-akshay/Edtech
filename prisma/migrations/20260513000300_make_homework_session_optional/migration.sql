-- Allow course-level assignments while preserving optional session-level scope.
ALTER TABLE "Homework" ALTER COLUMN "sessionId" DROP NOT NULL;
