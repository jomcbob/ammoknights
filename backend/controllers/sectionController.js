import { prisma } from "../lib/prisma.js"
import { replaceMedia, deleteUnusedMedia } from "../lib/cloudinary.js"
import { parseId, parseSectionInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { serverError, isNotFound } from "./indexController.js"

const ORDER = [{ position: "asc" }, { id: "asc" }]

// Public: visible sections in display order
const getVisibleSections = async (req, res) => {
  try {
    const sections = await prisma.section.findMany({
      where: { isVisible: true },
      select: { id: true, title: true, content: true, image: true, imageAlt: true },
      orderBy: ORDER,
    })
    return res.status(200).json(sections)
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin: every section, including hidden ones
const getAllSectionsAdmin = async (req, res) => {
  try {
    const sections = await prisma.section.findMany({ orderBy: ORDER })
    return res.status(200).json(sections)
  } catch (error) {
    return serverError(res, error)
  }
}

const getSectionAdmin = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid section id" })

  try {
    const section = await prisma.section.findUnique({ where: { id } })
    if (!section) return res.status(404).json({ error: "Section not found" })
    return res.status(200).json(section)
  } catch (error) {
    return serverError(res, error)
  }
}

// New sections go at the bottom of the page
const createSection = async (req, res) => {
  const { data, error } = parseSectionInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const last = await prisma.section.aggregate({ _max: { position: true } })
    const section = await prisma.section.create({
      data: { ...data, position: (last._max.position ?? -1) + 1 },
    })
    await logChange({ area: "section", action: "created", recordId: section.id, label: section.title, after: section })
    return res.status(201).json(section)
  } catch (error) {
    return serverError(res, error)
  }
}

const updateSection = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid section id" })

  const { data, error } = parseSectionInput(req.body, { partial: true })
  if (error) return res.status(400).json({ error })

  try {
    const before = await prisma.section.findUnique({ where: { id } })
    const section = await prisma.section.update({ where: { id }, data })
    // Remove the old file from Cloudinary if it was replaced
    replaceMedia(before?.image, section.image)
    await logChange({ area: "section", action: "updated", recordId: id, label: section.title, before, after: section })
    return res.status(200).json(section)
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Section not found" })
    return serverError(res, error)
  }
}

const deleteSection = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid section id" })

  try {
    const deleted = await prisma.section.delete({ where: { id } })
    deleteUnusedMedia(deleted.image)
    await logChange({ area: "section", action: "deleted", recordId: id, label: deleted.title, before: deleted })
    return res.status(204).end()
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Section not found" })
    return serverError(res, error)
  }
}

// Sets the display order. Body: { ids: [3, 1, 2] } = every section id, top to bottom.
const reorderSections = async (req, res) => {
  const ids = req.body?.ids
  if (!Array.isArray(ids) || ids.some((id) => !parseId(id)) || new Set(ids).size !== ids.length) {
    return res.status(400).json({ error: "ids must be a list of section ids" })
  }

  try {
    const existing = await prisma.section.findMany({ select: { id: true, title: true }, orderBy: ORDER })
    const existingIds = new Set(existing.map((s) => s.id))
    if (ids.length !== existingIds.size || ids.some((id) => !existingIds.has(Number(id)))) {
      return res.status(400).json({ error: "The list must include every section exactly once. Reload and try again." })
    }

    await prisma.$transaction(
      ids.map((id, index) =>
        prisma.section.update({ where: { id: Number(id) }, data: { position: index } })
      )
    )

    const sections = await prisma.section.findMany({ orderBy: ORDER })
    const beforeOrder = existing.map((s) => s.title)
    const afterOrder = sections.map((s) => s.title)
    if (beforeOrder.join("\n") !== afterOrder.join("\n")) {
      await logChange({
        area: "section",
        action: "reordered",
        label: "Section order",
        extra: [{ field: "order", before: beforeOrder, after: afterOrder }],
      })
    }
    return res.status(200).json(sections)
  } catch (error) {
    return serverError(res, error)
  }
}

export {
  getVisibleSections,
  getAllSectionsAdmin,
  getSectionAdmin,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
}
