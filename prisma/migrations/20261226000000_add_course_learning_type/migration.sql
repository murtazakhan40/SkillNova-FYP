-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "learningType" TEXT NOT NULL DEFAULT 'RECORDED';

-- CreateIndex
CREATE INDEX "Course_learningType_idx" ON "Course"("learningType");

-- CreateIndex
CREATE INDEX "Course_published_learningType_createdAt_idx" ON "Course"("published", "learningType", "createdAt");

