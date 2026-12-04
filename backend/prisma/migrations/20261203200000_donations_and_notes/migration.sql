-- CreateTable
CREATE TABLE "Donation" (
    "id" SERIAL NOT NULL,
    "sponsorId" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,
    "type" "DonationType" NOT NULL DEFAULT 'CASH',
    "donatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Donation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SponsorNote" (
    "id" SERIAL NOT NULL,
    "sponsorId" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SponsorNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Donation_sponsorId_idx" ON "Donation"("sponsorId");
CREATE INDEX "Donation_donatedAt_idx" ON "Donation"("donatedAt");
CREATE INDEX "SponsorNote_sponsorId_idx" ON "SponsorNote"("sponsorId");

-- AddForeignKey
ALTER TABLE "Donation" ADD CONSTRAINT "Donation_sponsorId_fkey" FOREIGN KEY ("sponsorId") REFERENCES "Sponsor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SponsorNote" ADD CONSTRAINT "SponsorNote_sponsorId_fkey" FOREIGN KEY ("sponsorId") REFERENCES "Sponsor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Move each sponsor's existing donation into the new Donation table
INSERT INTO "Donation" ("sponsorId", "amount", "type", "donatedAt", "createdAt")
SELECT "id", "amountDonated", "donationType", "donatedAt", "createdAt" FROM "Sponsor";

-- The donation fields now live on Donation
ALTER TABLE "Sponsor" DROP COLUMN "amountDonated",
DROP COLUMN "donationType",
DROP COLUMN "donatedAt";
