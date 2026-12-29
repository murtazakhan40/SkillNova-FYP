-- CreateTable: PrimaryActivity (additive migration, zero data deleted)
CREATE TABLE "PrimaryActivity" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en-US',
    "payloadJson" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PrimaryActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PrimaryActivity_slug_key" ON "PrimaryActivity"("slug");

-- CreateIndex
CREATE INDEX "PrimaryActivity_subjectId_order_idx" ON "PrimaryActivity"("subjectId", "order");

-- CreateIndex
CREATE INDEX "PrimaryActivity_type_isActive_idx" ON "PrimaryActivity"("type", "isActive");

-- AddForeignKey
ALTER TABLE "PrimaryActivity" ADD CONSTRAINT "PrimaryActivity_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "SchoolSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
