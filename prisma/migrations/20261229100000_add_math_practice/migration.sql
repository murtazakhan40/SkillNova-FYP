-- CreateTable: MathPracticeProblem (additive migration, zero data deleted)
CREATE TABLE "MathPracticeProblem" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "stepsJson" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "answerHint" TEXT,
    "difficulty" TEXT NOT NULL DEFAULT 'Easy',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MathPracticeProblem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MathPracticeProblem_slug_key" ON "MathPracticeProblem"("slug");

-- CreateIndex
CREATE INDEX "MathPracticeProblem_subjectId_order_idx" ON "MathPracticeProblem"("subjectId", "order");

-- CreateIndex
CREATE INDEX "MathPracticeProblem_topic_isActive_idx" ON "MathPracticeProblem"("topic", "isActive");

-- AddForeignKey
ALTER TABLE "MathPracticeProblem" ADD CONSTRAINT "MathPracticeProblem_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "SchoolSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
