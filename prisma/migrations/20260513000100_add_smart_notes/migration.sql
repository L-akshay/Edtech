-- CreateEnum
CREATE TYPE "SmartNoteStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "SmartNote" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "sessionId" TEXT,
    "teacherId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sourceText" TEXT NOT NULL,
    "generatedContentJson" JSONB NOT NULL,
    "editedContentJson" JSONB,
    "status" "SmartNoteStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SmartNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SmartNote_courseId_idx" ON "SmartNote"("courseId");

-- CreateIndex
CREATE INDEX "SmartNote_sessionId_idx" ON "SmartNote"("sessionId");

-- CreateIndex
CREATE INDEX "SmartNote_teacherId_idx" ON "SmartNote"("teacherId");

-- CreateIndex
CREATE INDEX "SmartNote_status_idx" ON "SmartNote"("status");

-- AddForeignKey
ALTER TABLE "SmartNote" ADD CONSTRAINT "SmartNote_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SmartNote" ADD CONSTRAINT "SmartNote_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ClassSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SmartNote" ADD CONSTRAINT "SmartNote_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
