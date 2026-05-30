-- AlterTable
ALTER TABLE "Job" ADD COLUMN "loomVideoRequired" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Job" ADD COLUMN "loomVideoInstructions" TEXT;

-- AlterTable
ALTER TABLE "Application" ADD COLUMN "loomVideoUrl" TEXT;
