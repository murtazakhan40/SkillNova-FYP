-- CreateTable: SchoolAdmission
CREATE TABLE "SchoolAdmission" (
    "id" TEXT NOT NULL,
    "applicationCode" TEXT NOT NULL,
    "rollNumber" TEXT,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "idType" TEXT NOT NULL,
    "idNumber" TEXT NOT NULL,
    "medium" TEXT NOT NULL DEFAULT 'ENGLISH',
    "classType" TEXT NOT NULL DEFAULT 'ONLINE',
    "classId" TEXT NOT NULL,
    "groupId" TEXT,
    "boardId" TEXT NOT NULL,
    "selectedSubjectsJson" TEXT NOT NULL,
    "previousResult" TEXT NOT NULL,
    "isMinor" BOOLEAN NOT NULL DEFAULT false,
    "parentName" TEXT,
    "parentEmail" TEXT,
    "parentPhone" TEXT,
    "parentRelationship" TEXT,
    "parentConsentGiven" BOOLEAN NOT NULL DEFAULT false,
    "parentConsentAt" TIMESTAMP(3),
    "idDocumentKey" TEXT NOT NULL,
    "idDocumentName" TEXT NOT NULL,
    "idDocumentSize" INTEGER NOT NULL,
    "idDocumentMime" TEXT NOT NULL,
    "resultDocumentKey" TEXT,
    "resultDocumentName" TEXT,
    "resultDocumentSize" INTEGER,
    "resultDocumentMime" TEXT,
    "adminNote" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolAdmission_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "SchoolAdmission_applicationCode_key" ON "SchoolAdmission"("applicationCode");
CREATE UNIQUE INDEX "SchoolAdmission_rollNumber_key" ON "SchoolAdmission"("rollNumber");
CREATE INDEX "SchoolAdmission_userId_idx" ON "SchoolAdmission"("userId");
CREATE INDEX "SchoolAdmission_status_idx" ON "SchoolAdmission"("status");
CREATE INDEX "SchoolAdmission_classId_idx" ON "SchoolAdmission"("classId");
CREATE INDEX "SchoolAdmission_boardId_idx" ON "SchoolAdmission"("boardId");
CREATE INDEX "SchoolAdmission_createdAt_idx" ON "SchoolAdmission"("createdAt");

-- Foreign Keys
ALTER TABLE "SchoolAdmission" ADD CONSTRAINT "SchoolAdmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SchoolAdmission" ADD CONSTRAINT "SchoolAdmission_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SchoolAdmission" ADD CONSTRAINT "SchoolAdmission_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SchoolAdmission" ADD CONSTRAINT "SchoolAdmission_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "StudyGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SchoolAdmission" ADD CONSTRAINT "SchoolAdmission_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "EducationBoard"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
