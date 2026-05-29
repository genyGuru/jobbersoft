-- AlterTable
ALTER TABLE "Job" ADD COLUMN "viewCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Job" ADD COLUMN "closesAt" DATETIME;

-- CreateIndex
CREATE INDEX "Job_closesAt_idx" ON "Job"("closesAt");
