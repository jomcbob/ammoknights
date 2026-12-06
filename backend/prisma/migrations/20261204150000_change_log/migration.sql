-- CreateTable
CREATE TABLE "ChangeLog" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "area" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "recordId" INTEGER,
    "label" TEXT NOT NULL,
    "sponsorId" INTEGER,
    "changes" JSONB NOT NULL,
    "restoredFrom" INTEGER,

    CONSTRAINT "ChangeLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ChangeLog_createdAt_idx" ON "ChangeLog"("createdAt");

-- CreateIndex
CREATE INDEX "ChangeLog_area_recordId_idx" ON "ChangeLog"("area", "recordId");

-- CreateIndex
CREATE INDEX "ChangeLog_sponsorId_idx" ON "ChangeLog"("sponsorId");

