-- AlterTable: content is now required (empty string when blank), plus new fields
ALTER TABLE "Section" ALTER COLUMN "content" SET DEFAULT '',
ALTER COLUMN "image" SET DEFAULT '',
ADD COLUMN "imageAlt" TEXT NOT NULL DEFAULT '',
ADD COLUMN "isVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "Section" SET "content" = '' WHERE "content" IS NULL;
ALTER TABLE "Section" ALTER COLUMN "content" SET NOT NULL;

-- Move the two sections that were hard-coded in frontend/src/pages/App.jsx into the database
INSERT INTO "Section" ("title", "content", "image", "imageAlt", "position") VALUES
('What We Do', 'We are an Idaho Falls–based FIRST Robotics Competition team made up of students, mentors, and sponsors from Idaho Falls and the surrounding communities. Every year, we take on a new challenge: designing, building, programming, and competing with a robot from the ground up. You can think of us like a sports team—but instead of a ball, we have a robot. Our competitions combine engineering, teamwork, strategy, and creativity, giving students the opportunity to put what they learn into practice. Before competition season begins, our team spends time developing the skills we need to succeed. Students learn 3D design, programming, electronics, mechanical design, fabrication, machining, driving, and how to safely use a variety of tools and equipment.', '/teamphotos/banner.jpg', 'Ammoknights team banner', 0),
('Our Team''s Mission:', 'We aim to provide a safe and welcoming environment for high-school-aged students interested in STEM and STEAM, and to help them compete well and have character building opportunities that may not be available to them in traditional extracurricular activities.

We seek to create a culture that supports STEM development in SE Idaho. We reach out to the community to collect and provide access to professional tools, training and materials and then use these to solve exciting and engaging engineering problems.

We work to provide support, training, knowledge and experience that will prepare students to become independent and active participants in their community. They learn to think through and identify challenges, and gain the confidence to develop and implement solutions. A skill applicable to all aspects of life.

By learning business and engineering principles students will leave our program armed to be leaders, active decision makers, and problem solvers.', '/teamphotos/pit.jpg', 'Ammoknights team in the pit', 1);

-- Prisma sets updatedAt itself, so the column doesn't keep a database default
ALTER TABLE "Section" ALTER COLUMN "updatedAt" DROP DEFAULT;
