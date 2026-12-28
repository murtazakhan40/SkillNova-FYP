-- CreateTable: ClassFeeStructure
CREATE TABLE "ClassFeeStructure" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "className" TEXT NOT NULL,
    "monthlyFee" DOUBLE PRECISION NOT NULL,
    "dueDayOfMonth" INTEGER NOT NULL DEFAULT 10,
    "currency" TEXT NOT NULL DEFAULT 'PKR',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClassFeeStructure_pkey" PRIMARY KEY ("id")
);

-- CreateTable: FeeInvoice
CREATE TABLE "FeeInvoice" (
    "id" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "studentEmail" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "userId" TEXT,
    "className" TEXT NOT NULL,
    "billingMonth" TEXT NOT NULL,
    "baseAmount" DOUBLE PRECISION NOT NULL,
    "discountAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "discountReason" TEXT,
    "netAmount" DOUBLE PRECISION NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'UNPAID',
    "method" TEXT,
    "transactionId" TEXT,
    "receiptKey" TEXT,
    "receiptName" TEXT,
    "receiptMime" TEXT,
    "adminNote" TEXT,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeInvoice_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ClassFeeStructure_classId_key" ON "ClassFeeStructure"("classId");
CREATE UNIQUE INDEX "FeeInvoice_invoiceNumber_key" ON "FeeInvoice"("invoiceNumber");
CREATE UNIQUE INDEX "FeeInvoice_transactionId_key" ON "FeeInvoice"("transactionId");
CREATE INDEX "FeeInvoice_studentEmail_billingMonth_idx" ON "FeeInvoice"("studentEmail", "billingMonth");
CREATE INDEX "FeeInvoice_status_dueDate_idx" ON "FeeInvoice"("status", "dueDate");
