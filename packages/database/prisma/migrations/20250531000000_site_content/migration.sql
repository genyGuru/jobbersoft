-- CreateTable
CREATE TABLE "SiteContent" (
    "slug" TEXT NOT NULL PRIMARY KEY,
    "contentJson" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);
