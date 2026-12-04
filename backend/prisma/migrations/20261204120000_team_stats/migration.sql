-- CreateTable
CREATE TABLE "TeamStats" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "studentCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeamStats_pkey" PRIMARY KEY ("id")
);

-- Start with the "25+ students" that was hard-coded on the Our Impact page
INSERT INTO "TeamStats" ("id", "studentCount", "updatedAt") VALUES (1, 25, CURRENT_TIMESTAMP);
