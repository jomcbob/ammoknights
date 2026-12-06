import { prisma } from "../lib/prisma.js"
import { FIELDS } from "../lib/history.js"
import { parseId, parseTierInput } from "../lib/validate.js"
import { serverError } from "./indexController.js"
import { applyTierUpdate } from "./tierController.js"

const PAGE_SIZE = 50
const AREAS = Object.keys(FIELDS)

// Admin: the change history, newest first, 50 at a time.
// Optional filters: ?area=tier, ?recordId=3 (with area), ?sponsorId=7 (the sponsor and
// their donations and notes), ?page=2
const getHistory = async (req, res) => {
  const { area, recordId, sponsorId, page } = req.query
  if (area !== undefined && !AREAS.includes(area)) return res.status(400).json({ error: "Unknown area" })
  if (recordId !== undefined && !parseId(recordId)) return res.status(400).json({ error: "Invalid record id" })
  if (sponsorId !== undefined && !parseId(sponsorId)) return res.status(400).json({ error: "Invalid sponsor id" })
  const pageNumber = page === undefined ? 1 : parseId(page)
  if (!pageNumber) return res.status(400).json({ error: "Invalid page" })

  const where = {
    ...(area && { area }),
    ...(recordId && { recordId: Number(recordId) }),
    ...(sponsorId && {
      OR: [
        { area: "sponsor", recordId: Number(sponsorId) },
        { sponsorId: Number(sponsorId) },
      ],
    }),
  }

  try {
    const [entries, total] = await Promise.all([
      prisma.changeLog.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (pageNumber - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      prisma.changeLog.count({ where }),
    ])
    return res.status(200).json({ entries, total, page: pageNumber, pageSize: PAGE_SIZE })
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin: put a tier change back, setting the fields it changed to what they were before.
// Only tier edits can be put back. Other changes show the old values so they can be
// re-entered by hand (old photos and videos are deleted from Cloudinary when replaced,
// so those couldn't be restored automatically anyway).
const restoreChange = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid history id" })

  try {
    const entry = await prisma.changeLog.findUnique({ where: { id } })
    if (!entry) return res.status(404).json({ error: "History entry not found" })
    if (entry.area !== "tier" || !["updated", "restored"].includes(entry.action) || !entry.recordId) {
      return res.status(400).json({ error: "Only tier changes can be put back" })
    }

    const previous = {}
    for (const change of entry.changes) {
      if (FIELDS.tier.includes(change.field)) previous[change.field] = change.before
    }
    const { data, error } = parseTierInput(previous)
    if (error) return res.status(400).json({ error })

    const current = await prisma.sponsorTier.findUnique({ where: { id: entry.recordId } })
    if (!current) return res.status(404).json({ error: "That tier no longer exists" })
    const alreadyBack = Object.entries(data).every(([field, value]) => JSON.stringify(current[field]) === JSON.stringify(value))
    if (alreadyBack) return res.status(400).json({ error: "The tier already has these values" })

    const { status, body } = await applyTierUpdate(entry.recordId, data, { action: "restored", restoredFrom: entry.id })
    return res.status(status).json(body)
  } catch (error) {
    if (error?.code === "P2002") return res.status(400).json({ error: "Another tier already uses that name or amount" })
    return serverError(res, error)
  }
}

export { getHistory, restoreChange }
