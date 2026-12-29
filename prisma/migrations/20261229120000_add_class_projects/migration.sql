-- CreateTable: SchoolProjectSubmission (additive migration, zero data deleted)
CREATE TABLE "SchoolProjectSubmission" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "subjectName" TEXT NOT NULL,
    "classGrade" INTEGER NOT NULL DEFAULT 7,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "fileMime" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "teacherFeedback" TEXT,
    "score" INTEGER,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolProjectSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SchoolProjectSubmission_studentId_classGrade_idx" ON "SchoolProjectSubmission"("studentId", "classGrade");

-- CreateIndex
CREATE INDEX "SchoolProjectSubmission_status_idx" ON "SchoolProjectSubmission"("status");

-- CreateIndex
CREATE INDEX "SchoolProjectSubmission_classGrade_createdAt_idx" ON "SchoolProjectSubmission"("classGrade", "createdAt");

-- AddForeignKey
ALTER TABLE "SchoolProjectSubmission" ADD CONSTRAINT "SchoolProjectSubmission_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolProjectSubmission" ADD CONSTRAINT "SchoolProjectSubmission_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
