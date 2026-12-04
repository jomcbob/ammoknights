import { getTierName } from "../sponsorTiers"

const RANGES = {
  "12m": "Last 12 months",
  "24m": "Last 24 months",
  thisYear: "This year",
  lastYear: "Last year",
  all: "All time",
}

const money = (amount) =>
  amount.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })

const typeLabel = (type) => (type === "SERVICE" ? "Service" : "Cash")

// Returns [start, end) in UTC for a range key; null means no limit
const getRangeBounds = (range) => {
  const now = new Date()
  const year = now.getUTCFullYear()

  switch (range) {
    case "12m":
      return [new Date(Date.UTC(year - 1, now.getUTCMonth(), now.getUTCDate())), null]
    case "24m":
      return [new Date(Date.UTC(year - 2, now.getUTCMonth(), now.getUTCDate())), null]
    case "thisYear":
      return [new Date(Date.UTC(year, 0, 1)), null]
    case "lastYear":
      return [new Date(Date.UTC(year - 1, 0, 1)), new Date(Date.UTC(year, 0, 1))]
    default:
      return [null, null]
  }
}

const inRange = (donations, range) => {
  const [start, end] = getRangeBounds(range)
  return donations.filter((d) => {
    const date = new Date(d.donatedAt)
    return (!start || date >= start) && (!end || date < end)
  })
}

const sumDonations = (donations) => donations.reduce((total, d) => total + d.amount, 0)

// Matches the public site: tier is based on the total given in the last 12 months
const currentTier = (donations) => getTierName(sumDonations(inRange(donations, "12m")))

export { RANGES, money, typeLabel, getRangeBounds, inRange, sumDonations, currentTier }
