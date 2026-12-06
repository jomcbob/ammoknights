import { prisma } from "../lib/prisma.js"
import { parseId, parseNoteInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { serverError, isNotFound } from "./indexController.js"

const createNote = async (req, res) => {
  const sponsorId = parseId(req.params.id)
  if (!sponsorId) return res.status(400).json({ error: "Invalid sponsor id" })

  const { data, error } = parseNoteInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const sponsor = await prisma.sponsor.findUnique({ where: { id: sponsorId }, select: { id: true, name: true } })
    if (!sponsor) return res.status(404).json({ error: "Sponsor not found" })

    const note = await prisma.sponsorNote.create({ data: { ...data, sponsorId } })
    await logChange({ area: "note", action: "created", recordId: note.id, label: sponsor.name, sponsorId, after: note })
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
    const before = await prisma.sponsorNote.findUnique({ where: { id } })
    const note = await prisma.sponsorNote.update({ where: { id }, data, include: { sponsor: { select: { name: true } } } })
    await logChange({ area: "note", action: "updated", recordId: id, label: note.sponsor.name, sponsorId: note.sponsorId, before, after: note })
    delete note.sponsor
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
    const deleted = await prisma.sponsorNote.delete({ where: { id }, include: { sponsor: { select: { name: true } } } })
    await logChange({ area: "note", action: "deleted", recordId: id, label: deleted.sponsor.name, sponsorId: deleted.sponsorId, before: deleted })
    return res.status(204).end()
  } catch (error) {
    if (isNotFound(error)) return res.status(404).json({ error: "Note not found" })
    return serverError(res, error)
  }
}

export { createNote, updateNote, deleteNote }
