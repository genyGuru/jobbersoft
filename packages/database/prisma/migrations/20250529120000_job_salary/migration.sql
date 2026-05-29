-- AlterTable
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_Job" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "employmentType" TEXT,
    "salaryMin" INTEGER,
    "salaryMax" INTEGER,
    "salaryCurrency" TEXT,
    "descriptionMd" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "publishedAt" DATETIME,
    "createdById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Job_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT INTO "new_Job" (
    "id", "slug", "title", "department", "location", "employmentType",
    "salaryMin", "salaryMax", "salaryCurrency", "descriptionMd", "status",
    "publishedAt", "createdById", "createdAt", "updatedAt"
)
SELECT
    "id", "slug", "title", "department", "location", "employmentType",
    NULL, NULL, NULL, "descriptionMd", "status",
    "publishedAt", "createdById", "createdAt", "updatedAt"
FROM "Job";

DROP TABLE "Job";
ALTER TABLE "new_Job" RENAME TO "Job";

CREATE UNIQUE INDEX "Job_slug_key" ON "Job"("slug");
CREATE INDEX "Job_status_idx" ON "Job"("status");
CREATE INDEX "Job_publishedAt_idx" ON "Job"("publishedAt");

PRAGMA foreign_keys=ON;
