-- Store the year a mentor started instead of a "years with the team" count that goes stale
ALTER TABLE "Mentor" ADD COLUMN "startYear" INTEGER;

UPDATE "Mentor"
SET "startYear" = EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER - "timeWithTeam";

ALTER TABLE "Mentor" ALTER COLUMN "startYear" SET NOT NULL;

ALTER TABLE "Mentor" DROP COLUMN "timeWithTeam";
