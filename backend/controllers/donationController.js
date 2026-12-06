import { prisma } from "../lib/prisma.js"
import { parseId, parseDonationInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { serverError, isNotFound } from "./indexController.js"

const createDonation = async (req, res) => {
  const sponsorId = parseId(req.params.id)
  if (!sponsorId) return res.status(400).json({ error: "Invalid sponsor id" })

  const { data, error } = parseDonationInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const sponsor = await prisma.sponsor.findUnique({ where: { id: sponsorId }, select: { id: true, name: true } })
    if (!sponsor) return res.status(404).json({ error: "Sponsor not found" })

    const donation = await prisma.donation.create({ data: { ...data, sponsorId } })
    await logChange({ area: "donation", action: "created", recordId: donation.id, label: sponsor.name, sponsorId, after: donation })
    return res.status(201).json(donation)
  } catch (error) {
    return serverError(res, error)
  }
}

const updateDonation = async (req, res) => {
  const id = parseId(req.params.donationId)
  if (!id) return res.status(400).json({ error: "Invalid donation id" })

  const { data, error } = parseDonationInput(req.body, { partial: true })
  if (error) return res.status(400).json({ error })

  try {
    const before = await prisma.donation.findUnique({ where: { id } })
    const donation = await prisma.donation.update({ where: { id }, data, include: { sponsor: { select: { name: true } } } })
    await logChange({ area: "donation", action: "updated", recordId: id, label: donation.sponsor.name, sponsorId: donation.sponsorId, before, after: donation })
    delete donation.sponsor
    return res.status(200).json(donation)
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Donation not found" })
    return serverError(res, error)
  }
}

const deleteDonation = async (req, res) => {
  const id = parseId(req.params.donationId)
  if (!id) return res.status(400).json({ error: "Invalid donation id" })

  try {
    const deleted = await prisma.donation.delete({ where: { id }, include: { sponsor: { select: { name: true } } } })
    await logChange({ area: "donation", action: "deleted", recordId: id, label: deleted.sponsor.name, sponsorId: deleted.sponsorId, before: deleted })
    return res.status(204).end()
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Donation not found" })
    return serverError(res, error)
  }
}

export { createDonation, updateDonation, deleteDonation }
