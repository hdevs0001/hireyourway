-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "customPrompt" TEXT;

-- CreateIndex
CREATE INDEX "Job_companyId_isActive_createdAt_idx" ON "Job"("companyId", "isActive", "createdAt" DESC);
