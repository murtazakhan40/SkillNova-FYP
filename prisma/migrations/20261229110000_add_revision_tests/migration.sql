-- CreateTable: RevisionTestQuestion (additive migration, zero data deleted)
CREATE TABLE "RevisionTestQuestion" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "optionsJson" TEXT NOT NULL,
    "correctIndex" INTEGER NOT NULL,
    "explanation" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en-US',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RevisionTestQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RevisionTestQuestion_slug_key" ON "RevisionTestQuestion"("slug");

-- CreateIndex
CREATE INDEX "RevisionTestQuestion_subjectId_order_idx" ON "RevisionTestQuestion"("subjectId", "order");

-- CreateIndex
CREATE INDEX "RevisionTestQuestion_topic_isActive_idx" ON "RevisionTestQuestion"("topic", "isActive");

-- AddForeignKey
ALTER TABLE "RevisionTestQuestion" ADD CONSTRAINT "RevisionTestQuestion_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "SchoolSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
