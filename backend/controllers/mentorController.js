import { prisma } from "../lib/prisma.js"
import { replaceMedia, deleteUnusedMedia } from "../lib/cloudinary.js"
import { parseId, parseMentorInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { serverError, isNotFound } from "./indexController.js"

// Public: current mentors only, for the website
const getCurrentMentors = async (req, res) => {
  try {
    const mentors = await prisma.mentor.findMany({
      where: { isCurrent: true },
      select: { id: true, name: true, bio: true, startYear: true, photo: true },
      // Longest-serving mentors first; ties go to whoever was added first
      orderBy: [{ startYear: "asc" }, { id: "asc" }],
    })

    // Years with the team, worked out from the year they started (0 = their first year)
    const thisYear = new Date().getFullYear()
    const result = mentors.map((mentor) => ({
      ...mentor,
      yearsWithTeam: Math.max(thisYear - mentor.startYear, 0),
    }))

    return res.status(200).json(result)
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin: every mentor, current and past
const getAllMentorsAdmin = async (req, res) => {
  try {
    const mentors = await prisma.mentor.findMany({
      orderBy: [{ isCurrent: "desc" }, { name: "asc" }],
    })
    return res.status(200).json(mentors)
  } catch (error) {
    return serverError(res, error)
  }
}

const getMentorAdmin = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid mentor id" })

  try {
    const mentor = await prisma.mentor.findUnique({ where: { id } })
    if (!mentor) return res.status(404).json({ error: "Mentor not found" })
    return res.status(200).json(mentor)
  } catch (error) {
    return serverError(res, error)
  }
}

const createMentor = async (req, res) => {
  const { data, error } = parseMentorInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const mentor = await prisma.mentor.create({ data })
    await logChange({ area: "mentor", action: "created", recordId: mentor.id, label: mentor.name, after: mentor })
    return res.status(201).json(mentor)
  } catch (error) {
    return serverError(res, error)
  }
}

const updateMentor = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid mentor id" })

  const { data, error } = parseMentorInput(req.body, { partial: true })
  if (error) return res.status(400).json({ error })

  try {
    const before = await prisma.mentor.findUnique({ where: { id } })
    const mentor = await prisma.mentor.update({ where: { id }, data })
    // Remove the old file from Cloudinary if it was replaced
    replaceMedia(before?.photo, mentor.photo)
    await logChange({ area: "mentor", action: "updated", recordId: id, label: mentor.name, before, after: mentor })
    return res.status(200).json(mentor)
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Mentor not found" })
    return serverError(res, error)
  }
}

const deleteMentor = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid mentor id" })

  try {
    const deleted = await prisma.mentor.delete({ where: { id } })
    deleteUnusedMedia(deleted.photo)
    await logChange({ area: "mentor", action: "deleted", recordId: id, label: deleted.name, before: deleted })
    return res.status(204).end()
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Mentor not found" })
    return serverError(res, error)
  }
}

export {
  getCurrentMentors,
  getAllMentorsAdmin,
  getMentorAdmin,
  createMentor,
  updateMentor,
  deleteMentor,
}
