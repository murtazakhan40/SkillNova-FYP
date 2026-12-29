-- DropIndex
DROP INDEX "User_trainerApprovalStatus_idx";

-- CreateTable
CREATE TABLE "AcademyProfile" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "address" TEXT,
    "phone" TEXT,
    "whatsapp" TEXT,
    "email" TEXT,
    "campusPhotoUrl" TEXT,
    "aboutPhotoUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademyProfile_pkey" PRIMARY KEY ("id")
);
