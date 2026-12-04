import { prisma } from "./prisma.js"

// Sponsorship tiers live in the SponsorTier table and are edited in the admin panel.
// This file holds the *rules* for placing sponsors in them, which stay in code.

const NO_TIER = "No tier"

// Tiers count what a sponsor gave in this many recent months
const TIER_WINDOW_MONTHS = 12

const tierWindowStart = () => {
  const since = new Date()
  since.setMonth(since.getMonth() - TIER_WINDOW_MONTHS)
  return since
}

// All tiers, lowest first, with two worked-out fields:
//   maxAmount: the most you can give and still be in this tier (null for the top tier)
//   isTitle:   true for the top tier, which only one sponsor can hold
const loadTiers = async () => {
  const tiers = await prisma.sponsorTier.findMany({ orderBy: { minAmount: "asc" } })
  return tiers.map((tier, index) => {
    const next = tiers[index + 1]
    return {
      ...tier,
      maxAmount: next ? next.minAmount - 1 : null,
      isTitle: !next,
    }
  })
}

// tiers must be lowest first (as loadTiers returns them)
const tierForAmount = (amount, tiers) =>
  [...tiers].reverse().find((tier) => amount >= tier.minAmount)?.name ?? NO_TIER

// When a sponsor's running total (oldest donation first) first reached `target`
const reachedAt = (donations, target) => {
  const sorted = [...donations].sort((a, b) => new Date(a.donatedAt) - new Date(b.donatedAt) || a.id - b.id)
  let total = 0
  for (const donation of sorted) {
    total += donation.amount
    if (total >= target) return new Date(donation.donatedAt)
  }
  return null
}

// Works out every sponsor's current tier from their donations in the last 12 months.
// There is only one Title Sponsor (the top tier): if several sponsors reach it, the one
// who reached it first keeps it and the others are placed in the next tier down.
// sponsors: [{ id, donations: [{ id, amount, donatedAt }] }] (donations already limited to the window)
// tiers: from loadTiers()
// Returns a Map of sponsor id -> { tier, amount }.
const assignTiers = (sponsors, tiers) => {
  const result = new Map()
  const top = tiers.at(-1)
  const belowTop = tiers.at(-2)
  let title = null

  for (const sponsor of sponsors) {
    const amount = sponsor.donations.reduce((sum, d) => sum + d.amount, 0)
    result.set(sponsor.id, { amount, tier: tierForAmount(amount, tiers) })

    if (top && amount >= top.minAmount) {
      const at = reachedAt(sponsor.donations, top.minAmount)
      if (!title || at < title.at || (at.getTime() === title.at.getTime() && sponsor.id < title.id)) {
        title = { id: sponsor.id, at }
      }
    }
  }

  if (top) {
    for (const [id, entry] of result) {
      if (entry.tier === top.name && id !== title?.id) entry.tier = belowTop?.name ?? NO_TIER
    }
  }

  return result
}

// Loads tiers and recent donations for every sponsor and returns assignTiers' Map
const loadCurrentTiers = async () => {
  const [tiers, sponsors] = await Promise.all([
    loadTiers(),
    prisma.sponsor.findMany({
      select: {
        id: true,
        donations: {
          where: { donatedAt: { gte: tierWindowStart() } },
          select: { id: true, amount: true, donatedAt: true },
        },
      },
    }),
  ])
  return assignTiers(sponsors, tiers)
}

export { NO_TIER, tierWindowStart, loadTiers, assignTiers, loadCurrentTiers }
