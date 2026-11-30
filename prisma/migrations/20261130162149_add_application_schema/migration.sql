-- AlterTable
ALTER TABLE "Candidate" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "Company" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "Job" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "Widget" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text,
ALTER COLUMN "widgetId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "WidgetJob" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "accounts" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "sessions" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    "candidateId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "widgetId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "resumeUrl" TEXT,
    "resumePublicUrl" TEXT,
    "candidateStatus" "CandidateStatusEnum" NOT NULL DEFAULT 'UNEVALUATED',
    "statusUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Application_candidateId_jobId_createdAt_idx" ON "Application"("candidateId", "jobId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Application_companyId_candidateStatus_idx" ON "Application"("companyId", "candidateStatus");

-- CreateIndex
CREATE INDEX "Application_widgetId_candidateStatus_idx" ON "Application"("widgetId", "candidateStatus");

-- CreateIndex
CREATE INDEX "Application_jobId_candidateStatus_idx" ON "Application"("jobId", "candidateStatus");

-- CreateIndex
CREATE INDEX "Application_candidateStatus_statusUpdatedAt_idx" ON "Application"("candidateStatus", "statusUpdatedAt");

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_widgetId_fkey" FOREIGN KEY ("widgetId") REFERENCES "Widget"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
