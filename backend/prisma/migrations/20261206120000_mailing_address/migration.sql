-- CreateTable
CREATE TABLE "MailingAddress" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "locationName" TEXT NOT NULL DEFAULT '',
    "careOf" TEXT NOT NULL DEFAULT '',
    "street" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "zip" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MailingAddress_pkey" PRIMARY KEY ("id")
);

-- The head mentor's house (CYA isn't taking the team's mail)
INSERT INTO "MailingAddress" ("id", "locationName", "careOf", "street", "city", "state", "zip", "updatedAt")
VALUES (1, 'Head mentor''s address', '', '3836 Heath Circle', 'Idaho Falls', 'ID', '83401', CURRENT_TIMESTAMP);
