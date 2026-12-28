-- CreateTable: ClassBatch
CREATE TABLE "ClassBatch" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "groupName" TEXT,
    "medium" TEXT NOT NULL DEFAULT 'ENGLISH',
    "timing" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClassBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable: BatchTimetableSlot
CREATE TABLE "BatchTimetableSlot" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "dayOfWeek" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "subjectName" TEXT NOT NULL,
    "teacherName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BatchTimetableSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable: SchoolHomework
CREATE TABLE "SchoolHomework" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "subjectName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SchoolHomework_pkey" PRIMARY KEY ("id")
);

-- CreateTable: SchoolExamResult
CREATE TABLE "SchoolExamResult" (
    "id" TEXT NOT NULL,
    "studentEmail" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "className" TEXT NOT NULL,
    "subjectName" TEXT NOT NULL,
    "examType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "marksObtained" DOUBLE PRECISION NOT NULL,
    "totalMarks" DOUBLE PRECISION NOT NULL,
    "grade" TEXT NOT NULL,
    "remarks" TEXT,
    "examDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SchoolExamResult_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ClassBatch_classId_isActive_idx" ON "ClassBatch"("classId", "isActive");
CREATE INDEX "BatchTimetableSlot_batchId_dayOfWeek_idx" ON "BatchTimetableSlot"("batchId", "dayOfWeek");
CREATE INDEX "SchoolHomework_batchId_dueDate_idx" ON "SchoolHomework"("batchId", "dueDate");
CREATE INDEX "SchoolExamResult_studentEmail_idx" ON "SchoolExamResult"("studentEmail");
CREATE INDEX "SchoolExamResult_examType_examDate_idx" ON "SchoolExamResult"("examType", "examDate");

ALTER TABLE "BatchTimetableSlot" ADD CONSTRAINT "BatchTimetableSlot_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "ClassBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SchoolHomework" ADD CONSTRAINT "SchoolHomework_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "ClassBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
