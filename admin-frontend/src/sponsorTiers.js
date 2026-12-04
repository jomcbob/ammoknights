// Tier names and minimum amounts, used to label sponsors in the admin panel.
// Keep these in sync with frontend/src/sponsorTiers.js (the public site's tier list).
const sponsorTiers = [
  { name: "Title Sponsor", min: 20000 },
  { name: "Royal", min: 5000 },
  { name: "Baron", min: 2000 },
  { name: "Knight", min: 1000 },
  { name: "Squire", min: 500 },
  { name: "Page", min: 250 },
]

const NO_TIER = "No tier"

const getTierName = (amount) =>
  sponsorTiers.find((tier) => amount >= tier.min)?.name ?? NO_TIER

export { sponsorTiers, getTierName, NO_TIER }
