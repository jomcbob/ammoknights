-- CreateTable
CREATE TABLE "Hero" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "videoUrl" TEXT NOT NULL,
    "posterUrl" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Hero_pkey" PRIMARY KEY ("id")
);

-- Start with the video that was hard-coded in frontend/src/pages/App.jsx
INSERT INTO "Hero" ("id", "videoUrl", "updatedAt") VALUES (1, '/hero-gameplay.mp4', CURRENT_TIMESTAMP);
