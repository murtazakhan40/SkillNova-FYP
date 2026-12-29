-- CreateTable: PictureLesson (additive migration, zero data deleted)
CREATE TABLE "PictureLesson" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleNative" TEXT,
    "description" TEXT,
    "visualEmoji" TEXT NOT NULL DEFAULT '📘',
    "imageUrl" TEXT,
    "audioText" TEXT NOT NULL,
    "audioUrl" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en-US',
    "cardTheme" TEXT NOT NULL DEFAULT 'blue',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PictureLesson_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PictureLesson_slug_key" ON "PictureLesson"("slug");

-- CreateIndex
CREATE INDEX "PictureLesson_subjectId_order_idx" ON "PictureLesson"("subjectId", "order");

-- CreateIndex
CREATE INDEX "PictureLesson_isActive_idx" ON "PictureLesson"("isActive");

-- AddForeignKey
ALTER TABLE "PictureLesson" ADD CONSTRAINT "PictureLesson_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "SchoolSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
