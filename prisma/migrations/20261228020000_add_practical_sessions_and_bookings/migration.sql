-- CreateTable
CREATE TABLE "PracticalSession" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "venue" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "durationMins" INTEGER NOT NULL DEFAULT 120,
    "seatLimit" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticalSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PracticalBooking" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'BOOKED',
    "attendanceStatus" TEXT,
    "bookedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelledAt" TIMESTAMP(3),
    "attendanceNote" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticalBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PracticalSession_courseId_idx" ON "PracticalSession"("courseId");
CREATE INDEX "PracticalSession_instructorId_idx" ON "PracticalSession"("instructorId");
CREATE INDEX "PracticalSession_scheduledAt_idx" ON "PracticalSession"("scheduledAt");
CREATE INDEX "PracticalSession_status_scheduledAt_idx" ON "PracticalSession"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "PracticalBooking_sessionId_status_idx" ON "PracticalBooking"("sessionId", "status");
CREATE INDEX "PracticalBooking_userId_status_idx" ON "PracticalBooking"("userId", "status");
CREATE UNIQUE INDEX "PracticalBooking_sessionId_userId_key" ON "PracticalBooking"("sessionId", "userId");

-- AddForeignKey
ALTER TABLE "PracticalSession" ADD CONSTRAINT "PracticalSession_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PracticalSession" ADD CONSTRAINT "PracticalSession_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PracticalBooking" ADD CONSTRAINT "PracticalBooking_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "PracticalSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PracticalBooking" ADD CONSTRAINT "PracticalBooking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
