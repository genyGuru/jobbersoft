-- AlterTable
ALTER TABLE "Job" ADD COLUMN "workMode" TEXT;
ALTER TABLE "Job" ADD COLUMN "country" TEXT;

-- CreateIndex
CREATE INDEX "Job_workMode_idx" ON "Job"("workMode");
CREATE INDEX "Job_country_idx" ON "Job"("country");
CREATE INDEX "Job_employmentType_idx" ON "Job"("employmentType");
