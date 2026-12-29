-- CreateTable: PastPaper (additive migration, zero data deleted)
CREATE TABLE "PastPaper" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "classGrade" INTEGER NOT NULL DEFAULT 10,
    "boardName" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "permissionConfirmed" BOOLEAN NOT NULL DEFAULT false,
    "permissionSource" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PastPaper_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PastPaper_classGrade_isActive_permissionConfirmed_idx" ON "PastPaper"("classGrade", "isActive", "permissionConfirmed");

-- CreateIndex
CREATE INDEX "PastPaper_subjectId_year_idx" ON "PastPaper"("subjectId", "year");

-- AddForeignKey
ALTER TABLE "PastPaper" ADD CONSTRAINT "PastPaper_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "SchoolSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
