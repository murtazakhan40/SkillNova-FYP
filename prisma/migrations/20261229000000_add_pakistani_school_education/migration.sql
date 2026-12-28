-- CreateTable: EducationBoard
CREATE TABLE "EducationBoard" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "province" TEXT NOT NULL DEFAULT 'Federal',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationBoard_pkey" PRIMARY KEY ("id")
);

-- CreateTable: SchoolClass
CREATE TABLE "SchoolClass" (
    "id" TEXT NOT NULL,
    "grade" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable: StudyGroup
CREATE TABLE "StudyGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudyGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable: SchoolSubject
CREATE TABLE "SchoolSubject" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "isCompulsory" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "classId" TEXT NOT NULL,
    "groupId" TEXT,
    "boardId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolSubject_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "EducationBoard_name_key" ON "EducationBoard"("name");
CREATE UNIQUE INDEX "EducationBoard_code_key" ON "EducationBoard"("code");
CREATE INDEX "EducationBoard_isActive_order_idx" ON "EducationBoard"("isActive", "order");

CREATE UNIQUE INDEX "SchoolClass_grade_key" ON "SchoolClass"("grade");
CREATE UNIQUE INDEX "SchoolClass_name_key" ON "SchoolClass"("name");
CREATE INDEX "SchoolClass_level_grade_idx" ON "SchoolClass"("level", "grade");
CREATE INDEX "SchoolClass_isActive_order_idx" ON "SchoolClass"("isActive", "order");

CREATE UNIQUE INDEX "StudyGroup_code_key" ON "StudyGroup"("code");
CREATE INDEX "StudyGroup_level_isActive_idx" ON "StudyGroup"("level", "isActive");

CREATE UNIQUE INDEX "SchoolSubject_code_key" ON "SchoolSubject"("code");
CREATE INDEX "SchoolSubject_classId_idx" ON "SchoolSubject"("classId");
CREATE INDEX "SchoolSubject_groupId_idx" ON "SchoolSubject"("groupId");
CREATE INDEX "SchoolSubject_boardId_idx" ON "SchoolSubject"("boardId");
CREATE INDEX "SchoolSubject_isActive_order_idx" ON "SchoolSubject"("isActive", "order");

-- Foreign Keys
ALTER TABLE "SchoolSubject" ADD CONSTRAINT "SchoolSubject_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SchoolSubject" ADD CONSTRAINT "SchoolSubject_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "StudyGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SchoolSubject" ADD CONSTRAINT "SchoolSubject_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "EducationBoard"("id") ON DELETE SET NULL ON UPDATE CASCADE;
