-- CreateTable: ChapterQuestion (additive migration, zero data deleted)
CREATE TABLE "ChapterQuestion" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "chapterNumber" INTEGER NOT NULL DEFAULT 1,
    "chapterTitle" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "optionsJson" TEXT,
    "correctIndex" INTEGER,
    "modelAnswer" TEXT NOT NULL,
    "marks" INTEGER NOT NULL DEFAULT 1,
    "language" TEXT NOT NULL DEFAULT 'en-US',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChapterQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ChapterQuestion_slug_key" ON "ChapterQuestion"("slug");

-- CreateIndex
CREATE INDEX "ChapterQuestion_subjectId_chapterNumber_order_idx" ON "ChapterQuestion"("subjectId", "chapterNumber", "order");

-- CreateIndex
CREATE INDEX "ChapterQuestion_type_isActive_idx" ON "ChapterQuestion"("type", "isActive");

-- AddForeignKey
ALTER TABLE "ChapterQuestion" ADD CONSTRAINT "ChapterQuestion_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "SchoolSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
