import { prisma } from "../lib/prisma.js"
import { loadTiers, loadCurrentTiers } from "../lib/tiers.js"
import { logChange } from "../lib/history.js"
import { parseId, parseTierInput } from "../lib/validate.js"
import { serverError, isNotFound } from "./indexController.js"

// Public: every sponsorship tier, lowest first, with maxAmount and isTitle worked out
const getTiers = async (req, res) => {
  try {
    return res.status(200).json(await loadTiers())
  } catch (error) {
    return serverError(res, error)
  }
}

// Sponsor name -> tier id, so moves can be spotted even if a tier was renamed in the same save
const tierIdsBySponsor = async () => {
  const [tiers, current, sponsors] = await Promise.all([
    loadTiers(),
    loadCurrentTiers(),
    prisma.sponsor.findMany({ select: { id: true, name: true } }),
  ])
  const idByName = new Map(tiers.map((tier) => [tier.name, tier.id]))
  const nameById = new Map(tiers.map((tier) => [tier.id, tier.name]))
  const result = new Map()
  for (const sponsor of sponsors) {
    result.set(sponsor.id, { name: sponsor.name, tierId: idByName.get(current.get(sponsor.id)?.tier) ?? null })
  }
  return { result, nameById }
}

// Changes one tier and records it in the change history.
// Used by both a normal edit and "Put back" from the history page.
// Returns { status, body } for the response.
const applyTierUpdate = async (id, data, { action = "updated", restoredFrom = null } = {}) => {
  if (data.name !== undefined || data.minAmount !== undefined) {
    const clash = await prisma.sponsorTier.findFirst({
      where: {
        id: { not: id },
        OR: [
          ...(data.name !== undefined ? [{ name: { equals: data.name, mode: "insensitive" } }] : []),
          ...(data.minAmount !== undefined ? [{ minAmount: data.minAmount }] : []),
        ],
      },
    })
    if (clash) {
      const field = clash.minAmount === data.minAmount ? "minimum amount" : "name"
      return { status: 400, body: { error: `${clash.name} already uses that ${field}` } }
    }
  }

  const before = await prisma.sponsorTier.findUnique({ where: { id } })
  if (!before) return { status: 404, body: { error: "Tier not found" } }

  // Changing an amount can move sponsors between tiers, so note who moved
  const amountChanges = data.minAmount !== undefined && data.minAmount !== before.minAmount
  const sponsorsBefore = amountChanges ? await tierIdsBySponsor() : null

  const after = await prisma.sponsorTier.update({ where: { id }, data })

  const extra = []
  if (amountChanges) {
    const sponsorsAfter = await tierIdsBySponsor()
    const tierName = (names, tierId) => names.get(tierId) ?? "No tier"
    const moved = []
    for (const [sponsorId, now] of sponsorsAfter.result) {
      const was = sponsorsBefore.result.get(sponsorId)
      if (was && was.tierId !== now.tierId) {
        moved.push(`${now.name}: ${tierName(sponsorsBefore.nameById, was.tierId)} → ${tierName(sponsorsAfter.nameById, now.tierId)}`)
      }
    }
    if (moved.length) extra.push({ field: "sponsorsMoved", before: null, after: moved.sort() })
  }

  await logChange({ area: "tier", action, recordId: id, label: after.name, before, after, extra, restoredFrom })
  return { status: 200, body: await loadTiers() }
}

// Admin: edit one tier. Returns the full updated list, because changing one tier's
// minimum amount changes the range of the tier below it.
const updateTier = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid tier id" })

  const { data, error } = parseTierInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const { status, body } = await applyTierUpdate(id, data)
    return res.status(status).json(body)
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Tier not found" })
    // P2002 = unique constraint (another tier was saved with the same name/amount at the same moment)
    if (error?.code === "P2002") return res.status(400).json({ error: "Another tier already uses that name or amount" })
    return serverError(res, error)
  }
}

export { getTiers, updateTier, applyTierUpdate }
