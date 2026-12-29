-- CreateTable: ReadingPassage (additive migration, zero data deleted)
CREATE TABLE "ReadingPassage" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "passageText" TEXT NOT NULL,
    "wordListJson" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en-US',
    "difficulty" TEXT NOT NULL DEFAULT 'Easy',
    "emoji" TEXT NOT NULL DEFAULT '📖',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReadingPassage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ReadingPassage_slug_key" ON "ReadingPassage"("slug");

-- CreateIndex
CREATE INDEX "ReadingPassage_subjectId_order_idx" ON "ReadingPassage"("subjectId", "order");

-- CreateIndex
CREATE INDEX "ReadingPassage_isActive_idx" ON "ReadingPassage"("isActive");

-- AddForeignKey
ALTER TABLE "ReadingPassage" ADD CONSTRAINT "ReadingPassage_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "SchoolSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
