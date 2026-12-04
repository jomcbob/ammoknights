-- AlterTable
ALTER TABLE "Sponsor" ADD COLUMN "donatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Existing sponsors: use the date they were added as their donation date
UPDATE "Sponsor" SET "donatedAt" = "createdAt";
