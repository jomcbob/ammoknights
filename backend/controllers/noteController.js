import { prisma } from "../lib/prisma.js"
import { parseId, parseNoteInput } from "../lib/validate.js"
import { serverError, isNotFound } from "./indexController.js"

const createNote = async (req, res) => {
  const sponsorId = parseId(req.params.id)
  if (!sponsorId) return res.status(400).json({ error: "Invalid sponsor id" })

  const { data, error } = parseNoteInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const sponsor = await prisma.sponsor.findUnique({ where: { id: sponsorId }, select: { id: true } })
    if (!sponsor) return res.status(404).json({ error: "Sponsor not found" })

    const note = await prisma.sponsorNote.create({ data: { ...data, sponsorId } })
    return res.status(201).json(note)
  } catch (error) {
    return serverError(res, error)
  }
}

const updateNote = async (req, res) => {
  const id = parseId(req.params.noteId)
  if (!id) return res.status(400).json({ error: "Invalid note id" })

  const { data, error } = parseNoteInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const note = await prisma.sponsorNote.update({ where: { id }, data })
    return res.status(200).json(note)
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Note not found" })
    return serverError(res, error)
  }
}

const deleteNote = async (req, res) => {
  const id = parseId(req.params.noteId)
  if (!id) return res.status(400).json({ error: "Invalid note id" })

  try {
    await prisma.sponsorNote.delete({ where: { id } })
    return res.status(204).end()
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Note not found" })
    return serverError(res, error)
  }
}

export { createNote, updateNote, deleteNote }
