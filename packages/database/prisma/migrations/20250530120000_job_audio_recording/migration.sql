-- AlterTable
ALTER TABLE "Job" ADD COLUMN "audioRecordingRequired" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Job" ADD COLUMN "audioRecordingMaxMinutes" INTEGER;

-- AlterTable
ALTER TABLE "Application" ADD COLUMN "audioRecordingPath" TEXT;
