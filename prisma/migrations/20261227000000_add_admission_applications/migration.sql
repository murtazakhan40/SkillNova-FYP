-- CreateTable
CREATE TABLE "AdmissionApplication" (
    "id" TEXT NOT NULL,
    "applicationCode" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "learningType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "idType" TEXT NOT NULL,
    "idNumber" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "educationLevel" TEXT NOT NULL,
    "motivation" TEXT,
    "age" INTEGER NOT NULL,
    "isMinor" BOOLEAN NOT NULL DEFAULT false,
    "parentName" TEXT,
    "parentEmail" TEXT,
    "parentPhone" TEXT,
    "parentRelationship" TEXT,
    "parentConsentGiven" BOOLEAN NOT NULL DEFAULT false,
    "parentConsentAt" TIMESTAMP(3),
    "idDocumentUrl" TEXT NOT NULL,
    "idDocumentName" TEXT NOT NULL,
    "idDocumentSize" INTEGER NOT NULL,
    "idDocumentMime" TEXT NOT NULL,
    "academicDocumentUrl" TEXT,
    "academicDocumentName" TEXT,
    "academicDocumentSize" INTEGER,
    "academicDocumentMime" TEXT,
    "adminNote" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdmissionApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdmissionApplication_applicationCode_key" ON "AdmissionApplication"("applicationCode");

-- CreateIndex
CREATE INDEX "AdmissionApplication_userId_idx" ON "AdmissionApplication"("userId");

-- CreateIndex
CREATE INDEX "AdmissionApplication_courseId_idx" ON "AdmissionApplication"("courseId");

-- CreateIndex
CREATE INDEX "AdmissionApplication_status_idx" ON "AdmissionApplication"("status");

-- CreateIndex
CREATE INDEX "AdmissionApplication_userId_status_idx" ON "AdmissionApplication"("userId", "status");

-- CreateIndex
CREATE INDEX "AdmissionApplication_createdAt_idx" ON "AdmissionApplication"("createdAt");

-- AddForeignKey
ALTER TABLE "AdmissionApplication" ADD CONSTRAINT "AdmissionApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdmissionApplication" ADD CONSTRAINT "AdmissionApplication_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdmissionApplication" ADD CONSTRAINT "AdmissionApplication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
