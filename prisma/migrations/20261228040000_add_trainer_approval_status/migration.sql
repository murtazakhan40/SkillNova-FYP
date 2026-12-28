-- AlterTable: add trainer approval status (existing users/trainers default to APPROVED)
ALTER TABLE "User" ADD COLUMN "trainerApprovalStatus" TEXT NOT NULL DEFAULT 'APPROVED';

-- CreateIndex
CREATE INDEX "User_trainerApprovalStatus_idx" ON "User"("trainerApprovalStatus");
