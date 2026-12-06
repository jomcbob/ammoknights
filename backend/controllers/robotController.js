import { prisma } from "../lib/prisma.js"
import { deleteUnusedMedia } from "../lib/cloudinary.js"
import { logChange } from "../lib/history.js"
import { parseId, parseRobotInput } from "../lib/validate.js"
import { serverError, isNotFound } from "./indexController.js"

// Newest season first
const ORDER = [{ year: "desc" }, { id: "desc" }]

// "Iron Lancer" in 2025 -> "2025-iron-lancer". Adds -2, -3, ... if another robot has it.
const makeSlug = async (name, year, exceptId = null) => {
  // Don't repeat the year if the name already starts with it ("2015 Robot" -> "2015-robot")
  const label = String(name).trim().startsWith(String(year)) ? name : `${year}-${name}`
  const base = label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || String(year)

  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    const taken = await prisma.robot.findFirst({
      where: { slug, ...(exceptId && { id: { not: exceptId } }) },
      select: { id: true },
    })
    if (!taken) return slug
  }
}

// Every Cloudinary file a robot uses
const mediaOf = (robot) => [robot?.coverImage, ...(robot?.photos ?? []).map((p) => p.url)].filter(Boolean)

// Public: visible robots for the home page (card fields only)
const getVisibleRobots = async (req, res) => {
  try {
    const robots = await prisma.robot.findMany({
      where: { isVisible: true },
      select: { id: true, slug: true, name: true, year: true, game: true, summary: true, coverImage: true, coverImageAlt: true },
      orderBy: ORDER,
    })
    return res.status(200).json(robots)
  } catch (error) {
    return serverError(res, error)
  }
}

// Public: one visible robot's page, by its address (e.g. 2025-iron-lancer)
const getRobotBySlug = async (req, res) => {
  const slug = String(req.params.slug ?? "").toLowerCase()
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return res.status(404).json({ error: "Robot not found" })

  try {
    const robot = await prisma.robot.findFirst({ where: { slug, isVisible: true } })
    if (!robot) return res.status(404).json({ error: "Robot not found" })
    const { createdAt, updatedAt, isVisible, ...publicFields } = robot
    return res.status(200).json(publicFields)
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin: every robot, including hidden ones
const getAllRobotsAdmin = async (req, res) => {
  try {
    return res.status(200).json(await prisma.robot.findMany({ orderBy: ORDER }))
  } catch (error) {
    return serverError(res, error)
  }
}

const getRobotAdmin = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid robot id" })

  try {
    const robot = await prisma.robot.findUnique({ where: { id } })
    if (!robot) return res.status(404).json({ error: "Robot not found" })
    return res.status(200).json(robot)
  } catch (error) {
    return serverError(res, error)
  }
}

const createRobot = async (req, res) => {
  const { data, error } = parseRobotInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const robot = await prisma.robot.create({
      data: { highlights: [], ...data, slug: await makeSlug(data.name, data.year) },
    })
    await logChange({ area: "robot", action: "created", recordId: robot.id, label: robot.name, after: robot })
    return res.status(201).json(robot)
  } catch (error) {
    return serverError(res, error)
  }
}

const updateRobot = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid robot id" })

  const { data, error } = parseRobotInput(req.body, { partial: true })
  if (error) return res.status(400).json({ error })

  try {
    const before = await prisma.robot.findUnique({ where: { id } })
    if (!before) return res.status(404).json({ error: "Robot not found" })

    // A new name or year gets a new address
    const name = data.name ?? before.name
    const year = data.year ?? before.year
    const slug = name !== before.name || year !== before.year ? await makeSlug(name, year, id) : before.slug

    const robot = await prisma.robot.update({ where: { id }, data: { ...data, slug } })

    // Remove photos that were replaced or taken out of the gallery
    const kept = new Set(mediaOf(robot))
    deleteUnusedMedia(...mediaOf(before).filter((url) => !kept.has(url)))

    await logChange({ area: "robot", action: "updated", recordId: id, label: robot.name, before, after: robot })
    return res.status(200).json(robot)
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Robot not found" })
    return serverError(res, error)
  }
}

const deleteRobot = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid robot id" })

  try {
    const deleted = await prisma.robot.delete({ where: { id } })
    deleteUnusedMedia(...mediaOf(deleted))
    await logChange({ area: "robot", action: "deleted", recordId: id, label: deleted.name, before: deleted })
    return res.status(204).end()
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Robot not found" })
    return serverError(res, error)
  }
}

export {
  getVisibleRobots,
  getRobotBySlug,
  getAllRobotsAdmin,
  getRobotAdmin,
  createRobot,
  updateRobot,
  deleteRobot,
}
