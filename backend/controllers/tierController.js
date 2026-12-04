import { prisma } from "../lib/prisma.js"
import { loadTiers } from "../lib/tiers.js"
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

// Admin: edit one tier. Returns the full updated list, because changing one tier's
// minimum amount changes the range of the tier below it.
const updateTier = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid tier id" })

  const { data, error } = parseTierInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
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
        return res.status(400).json({ error: `${clash.name} already uses that ${field}` })
      }
    }

    await prisma.sponsorTier.update({ where: { id }, data })
    return res.status(200).json(await loadTiers())
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Tier not found" })
    // P2002 = unique constraint (another tier was saved with the same name/amount at the same moment)
    if (error?.code === "P2002") return res.status(400).json({ error: "Another tier already uses that name or amount" })
    return serverError(res, error)
  }
}

export { getTiers, updateTier }
