-- AlterTable
ALTER TABLE "Mentor" ADD COLUMN "isCurrent" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "photo" TEXT NOT NULL DEFAULT '',
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Move the mentors that were hard-coded in frontend/src/mentors.jsx into the database
INSERT INTO "Mentor" ("name", "timeWithTeam", "bio") VALUES
('Shawn', 5, 'I got involved in FLL with my kids and then continued into FRC. I like helping the kids turn their ideas into reality, and seeing them tackle problems with creativity. In my spare time I like to hang out with my family, hike, camp, boat, and build things.'),
('Anne', 6, 'I got involved when my son started doing it and have just stuck with it. I love seeing the fun side of engineering. In my spare time I like to read, sew, travel, take care of my garden in the summer and go fishing.');
