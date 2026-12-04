import { prisma } from "../lib/prisma.js"
import { replaceMedia, deleteUnusedMedia } from "../lib/cloudinary.js"
import { parseId, parseSponsorInput, parseDonationInput } from "../lib/validate.js"

// The public site places sponsors in tiers by how much they gave in this many recent months
const PUBLIC_TIER_WINDOW_MONTHS = 12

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
// amountDonated is the total from the last PUBLIC_TIER_WINDOW_MONTHS months.
// donationType is CASH, SERVICE, or MIXED (both) for those donations.
const getAllSponsors = async (req, res) => {
  const since = new Date()
  since.setMonth(since.getMonth() - PUBLIC_TIER_WINDOW_MONTHS)

  try {
    const sponsors = await prisma.sponsor.findMany({
      select: {
        id: true,
        name: true,
        logo: true,
        websiteUrl: true,
        donations: {
          where: { donatedAt: { gte: since } },
          select: { amount: true, type: true },
        },
      },
    })

    const result = sponsors.map(({ donations, ...sponsor }) => {
      const types = new Set(donations.map((d) => d.type))
      return {
        ...sponsor,
        amountDonated: donations.reduce((total, d) => total + d.amount, 0),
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
    return res.status(200).json(sponsors)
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
    return res.status(200).json(sponsor)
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
    const before = await prisma.sponsor.findUnique({ where: { id }, select: { logo: true } })
    const sponsor = await prisma.sponsor.update({ where: { id }, data })
    // Remove the old file from Cloudinary if it was replaced
    replaceMedia(before?.logo, sponsor.logo)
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
    const deleted = await prisma.sponsor.delete({ where: { id } })
    deleteUnusedMedia(deleted.logo)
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
