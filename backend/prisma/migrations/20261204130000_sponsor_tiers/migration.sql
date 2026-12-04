-- CreateTable
CREATE TABLE "SponsorTier" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "minAmount" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "benefits" TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "listedOnSite" BOOLEAN NOT NULL DEFAULT true,
    "inCarousel" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SponsorTier_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SponsorTier_name_key" ON "SponsorTier"("name");

-- CreateIndex
CREATE UNIQUE INDEX "SponsorTier_minAmount_key" ON "SponsorTier"("minAmount");


-- Start with the sponsorship levels that were previously written in the code
-- (frontend/src/sponsorTiers.js), so nothing changes on the website.
INSERT INTO "SponsorTier" ("name", "minAmount", "color", "description", "benefits", "featured", "listedOnSite", "inCarousel", "updatedAt") VALUES
  ('Page', 250, '#647789', 'Help us keep the Ammoknights growing.', ARRAY[
    'Thank-you recognition',
    'Team photo'
  ]::TEXT[], false, false, false, CURRENT_TIMESTAMP),
  ('Squire', 500, '#3B789F', 'Become an important supporter of our team.', ARRAY[
    'Everything included with Page',
    'Logo on team website with a link to your business',
    'Social media shout-out'
  ]::TEXT[], false, true, false, CURRENT_TIMESTAMP),
  ('Knight', 1000, '#155A8A', 'Become an official Ammoknights sponsor.', ARRAY[
    'Everything included with Squire',
    'Listed on team T-shirt',
    'Logo on team banner',
    'Invitation to team banquet'
  ]::TEXT[], true, true, false, CURRENT_TIMESTAMP),
  ('Baron', 2000, '#547B72', 'Put your business directly alongside our team.', ARRAY[
    'Everything included with Knight',
    'Logo on our robot',
    'Invitations to team events',
    'Special recognition at our banquet',
    '"Proud Supporter of the Ammoknights" graphic for your website and social media',
    'Logo on our main page sponsor carousel with a link to your business'
  ]::TEXT[], false, true, true, CURRENT_TIMESTAMP),
  ('Royal', 5000, '#75658F', 'A premium partnership with the Ammoknights.', ARRAY[
    'Everything included with Baron',
    'Premium logo placement on robot and banner',
    'Private Knights Robotics Experience at your business',
    'Team brings the competition robot',
    'Live robot demonstration',
    'Sponsor gets to drive the robot',
    'Meet the team and learn how your partnership has impacted them',
    'Team photo opportunity',
    'Special recognition as a Royal Sponsor',
    'Personalized team thank-you'
  ]::TEXT[], false, true, true, CURRENT_TIMESTAMP),
  ('Title Sponsor', 20000, '#A38D5D', 'Become the single Title Sponsor for the season.', ARRAY[
    'Everything included with Royal',
    'Your giant logo on an entire side of our robot',
    'Listed as our Title Sponsor on our website',
    'Our team logo displayed alongside your business',
    'Recognition in our acceptance announcement if invited to a top alliance',
    'Unique trophy designed by our CAD team'
  ]::TEXT[], false, true, true, CURRENT_TIMESTAMP);
