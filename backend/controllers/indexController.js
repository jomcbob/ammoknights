import { prisma } from "../lib/prisma.js"
import { replaceMedia, deleteUnusedMedia } from "../lib/cloudinary.js"
import { parseId, parseSponsorInput, parseDonationInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { assignTiers, loadCurrentTiers, loadTiers, tierWindowStart, NO_TIER } from "../lib/tiers.js"

const serverError = (res, error) => {
  console.error(error)
  return res.status(500).json({ error: "Internal server error" })
}

// Prisma P2025 = the record to update/delete doesn't exist
const isNotFound = (error) => error?.code === "P2025"

const test = (req, res) => {
  res.json({ message: 'test!' })
}

// Public list for the website: no emails or notes.
// amountDonated is the total from the last 12 months, and tier is the tier that earns
// (see lib/tiers.js; only one sponsor can be Title Sponsor).
// inCarousel is true when that tier is set to show logos in the sponsor carousel.
// donationType is CASH, SERVICE, or MIXED (both) for those donations.
const getAllSponsors = async (req, res) => {
  const since = tierWindowStart()

  try {
    const sponsors = await prisma.sponsor.findMany({
      select: {
        id: true,
        name: true,
        logo: true,
        websiteUrl: true,
        donations: {
          where: { donatedAt: { gte: since } },
          select: { id: true, amount: true, type: true, donatedAt: true },
        },
      },
    })

    const tierList = await loadTiers()
    const tiers = assignTiers(sponsors, tierList)
    const carouselTiers = new Set(tierList.filter((t) => t.inCarousel).map((t) => t.name))

    const result = sponsors.map(({ donations, ...sponsor }) => {
      const types = new Set(donations.map((d) => d.type))
      return {
        ...sponsor,
        amountDonated: tiers.get(sponsor.id).amount,
        tier: tiers.get(sponsor.id).tier,
        inCarousel: carouselTiers.has(tiers.get(sponsor.id).tier),
        donationType: types.size > 1 ? "MIXED" : ([...types][0] ?? "CASH"),
      }
    })

    return res.status(200).json(result)
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin list: every sponsor with all their donations and how many notes they have
const getAllSponsorsAdmin = async (req, res) => {
  try {
    const sponsors = await prisma.sponsor.findMany({
      include: {
        donations: { orderBy: { donatedAt: "desc" } },
        _count: { select: { notes: true } },
      },
      orderBy: { name: "asc" },
    })
    const tiers = await loadCurrentTiers()
    const result = sponsors.map((sponsor) => ({
      ...sponsor,
      currentTier: tiers.get(sponsor.id)?.tier ?? NO_TIER,
    }))
    return res.status(200).json(result)
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin detail: one sponsor with full donation history and notes
const getSponsorAdmin = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid sponsor id" })

  try {
    const sponsor = await prisma.sponsor.findUnique({
      where: { id },
      include: {
        donations: { orderBy: { donatedAt: "desc" } },
        notes: { orderBy: { createdAt: "desc" } },
      },
    })
    if (!sponsor) return res.status(404).json({ error: "Sponsor not found" })
    // The tier depends on other sponsors too (only one Title Sponsor), so work out all of them
    const tiers = await loadCurrentTiers()
    return res.status(200).json({ ...sponsor, currentTier: tiers.get(sponsor.id)?.tier ?? NO_TIER })
  } catch (error) {
    return serverError(res, error)
  }
}

// Creates a sponsor. If donation fields are included, also records their first donation.
const createNewSponsor = async (req, res) => {
  const sponsorInput = parseSponsorInput(req.body)
  if (sponsorInput.error) return res.status(400).json({ error: sponsorInput.error })

  const { donation } = req.body ?? {}
  let donationData = null
  if (donation) {
    const donationInput = parseDonationInput(donation)
    if (donationInput.error) return res.status(400).json({ error: donationInput.error })
    donationData = donationInput.data
  }

  try {
    const sponsor = await prisma.sponsor.create({
      data: {
        ...sponsorInput.data,
        ...(donationData && { donations: { create: donationData } }),
      },
      include: { donations: true },
    })
    await logChange({ area: "sponsor", action: "created", recordId: sponsor.id, label: sponsor.name, after: sponsor })
    for (const donation of sponsor.donations) {
      await logChange({ area: "donation", action: "created", recordId: donation.id, label: sponsor.name, sponsorId: sponsor.id, after: donation })
    }
    return res.status(201).json(sponsor)
  } catch (error) {
    return serverError(res, error)
  }
}

// Edits sponsor profile fields (name, email, logo, website)
const updateSponsor = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid sponsor id" })

  const { data, error } = parseSponsorInput(req.body, { partial: true })
  if (error) return res.status(400).json({ error })

  try {
    const before = await prisma.sponsor.findUnique({ where: { id } })
    const sponsor = await prisma.sponsor.update({ where: { id }, data })
    // Remove the old file from Cloudinary if it was replaced
    replaceMedia(before?.logo, sponsor.logo)
    await logChange({ area: "sponsor", action: "updated", recordId: id, label: sponsor.name, before, after: sponsor })
    return res.status(200).json(sponsor)
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Sponsor not found" })
    return serverError(res, error)
  }
}

// Deletes a sponsor along with all their donations and notes
const deleteSponsor = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid sponsor id" })

  try {
    const deleted = await prisma.sponsor.delete({
      where: { id },
      include: { donations: { select: { amount: true } }, _count: { select: { notes: true } } },
    })
    deleteUnusedMedia(deleted.logo)
    // Their donations and notes are deleted too, so record how many there were
    const total = deleted.donations.reduce((sum, d) => sum + d.amount, 0)
    const extra = []
    if (deleted.donations.length) {
      extra.push({ field: "donations", before: `${deleted.donations.length} donation(s), $${total.toLocaleString("en-US")} in total`, after: null })
    }
    if (deleted._count.notes) extra.push({ field: "notes", before: `${deleted._count.notes} note(s)`, after: null })
    await logChange({ area: "sponsor", action: "deleted", recordId: id, label: deleted.name, before: deleted, extra })
    return res.status(204).end()
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Sponsor not found" })
    return serverError(res, error)
  }
}

export {
  test,
  getAllSponsors,
  getAllSponsorsAdmin,
  getSponsorAdmin,
  createNewSponsor,
  updateSponsor,
  deleteSponsor,
  serverError,
  isNotFound,
}
