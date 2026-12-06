import { prisma } from "../lib/prisma.js"
import { logChange } from "../lib/history.js"
import { parseId, parseInvoiceInput, parseDay } from "../lib/validate.js"
import { serverError } from "./indexController.js"

const WITH_SPONSOR = { sponsor: { select: { id: true, name: true } } }

// INV-2026-007
const formatNumber = (year, sequence) => `INV-${year}-${String(sequence).padStart(3, "0")}`

// Admin: every invoice, newest first
const getInvoices = async (req, res) => {
  const sponsorId = req.query.sponsorId === undefined ? null : parseId(req.query.sponsorId)
  if (req.query.sponsorId !== undefined && !sponsorId) return res.status(400).json({ error: "Invalid sponsor id" })

  try {
    const invoices = await prisma.invoice.findMany({
      where: sponsorId ? { sponsorId } : {},
      include: WITH_SPONSOR,
      orderBy: [{ issuedAt: "desc" }, { id: "desc" }],
    })
    return res.status(200).json(invoices)
  } catch (error) {
    return serverError(res, error)
  }
}

const getInvoice = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid invoice id" })

  try {
    const invoice = await prisma.invoice.findUnique({ where: { id }, include: WITH_SPONSOR })
    if (!invoice) return res.status(404).json({ error: "Invoice not found" })
    return res.status(200).json(invoice)
  } catch (error) {
    return serverError(res, error)
  }
}

// Makes a new invoice with the next number for its year. Numbers are never reused, even if an
// invoice is voided. If two people save at the same moment, the unique index makes one retry.
const createInvoice = async (req, res) => {
  const { data, error } = parseInvoiceInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    if (data.sponsorId) {
      const sponsor = await prisma.sponsor.findUnique({ where: { id: data.sponsorId }, select: { id: true } })
      if (!sponsor) return res.status(400).json({ error: "That sponsor doesn't exist" })
    }

    const year = data.issuedAt.getUTCFullYear()
    for (let attempt = 0; attempt < 5; attempt++) {
      const last = await prisma.invoice.aggregate({ where: { year }, _max: { sequence: true } })
      const sequence = (last._max.sequence ?? 0) + 1
      try {
        const invoice = await prisma.invoice.create({
          data: { ...data, year, sequence, number: formatNumber(year, sequence) },
          include: WITH_SPONSOR,
        })
        await logChange({ area: "invoice", action: "created", recordId: invoice.id, label: invoice.number, sponsorId: invoice.sponsorId, after: invoice })
        return res.status(201).json(invoice)
      } catch (err) {
        if (err?.code !== "P2002") throw err // someone else just took this number: try the next one
      }
    }
    return res.status(409).json({ error: "Couldn't get an invoice number. Please try again." })
  } catch (error) {
    return serverError(res, error)
  }
}

// Edit an unpaid invoice (the number stays the same)
const updateInvoice = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid invoice id" })

  const { data, error } = parseInvoiceInput(req.body, { partial: true })
  if (error) return res.status(400).json({ error })

  try {
    const before = await prisma.invoice.findUnique({ where: { id } })
    if (!before) return res.status(404).json({ error: "Invoice not found" })
    if (before.status !== "UNPAID") return res.status(400).json({ error: "Only unpaid invoices can be edited" })

    const issuedAt = data.issuedAt ?? before.issuedAt
    const dueAt = data.dueAt ?? before.dueAt
    if (dueAt < issuedAt) return res.status(400).json({ error: "The due date can't be before the invoice date" })
    if (data.sponsorId) {
      const sponsor = await prisma.sponsor.findUnique({ where: { id: data.sponsorId }, select: { id: true } })
      if (!sponsor) return res.status(400).json({ error: "That sponsor doesn't exist" })
    }

    const invoice = await prisma.invoice.update({ where: { id }, data, include: WITH_SPONSOR })
    await logChange({ area: "invoice", action: "updated", recordId: id, label: invoice.number, sponsorId: invoice.sponsorId, before, after: invoice })
    return res.status(200).json(invoice)
  } catch (error) {
    return serverError(res, error)
  }
}

// Marks an invoice paid and records the donation, so the sponsor's tier and the website update.
// If the invoice isn't linked to a sponsor yet, a sponsor is created from the bill-to details.
// Body: { paidAt: "2026-12-05", type: "CASH" | "SERVICE" }
const markPaid = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid invoice id" })

  const paidAt = parseDay(req.body?.paidAt)
  if (!paidAt) return res.status(400).json({ error: "Payment date isn't a valid date" })
  const type = req.body?.type === "SERVICE" ? "SERVICE" : "CASH"

  try {
    const before = await prisma.invoice.findUnique({ where: { id } })
    if (!before) return res.status(404).json({ error: "Invoice not found" })
    if (before.status !== "UNPAID") return res.status(400).json({ error: "Only unpaid invoices can be marked paid" })

    const { invoice, sponsor, donation, createdSponsor } = await prisma.$transaction(async (tx) => {
      let sponsor = before.sponsorId ? await tx.sponsor.findUnique({ where: { id: before.sponsorId } }) : null
      const createdSponsor = !sponsor
      if (!sponsor) {
        sponsor = await tx.sponsor.create({ data: { name: before.billToName, email: before.email, logo: "", websiteUrl: "" } })
      }
      const donation = await tx.donation.create({
        data: {
          sponsorId: sponsor.id,
          amount: before.amount,
          type,
          donatedAt: paidAt,
          description: `Invoice ${before.number}: ${before.description}`.slice(0, 500),
        },
      })
      const invoice = await tx.invoice.update({
        where: { id },
        data: { status: "PAID", paidAt, donationId: donation.id, sponsorId: sponsor.id },
        include: WITH_SPONSOR,
      })
      return { invoice, sponsor, donation, createdSponsor }
    })

    if (createdSponsor) await logChange({ area: "sponsor", action: "created", recordId: sponsor.id, label: sponsor.name, after: sponsor })
    await logChange({ area: "donation", action: "created", recordId: donation.id, label: sponsor.name, sponsorId: sponsor.id, after: donation })
    await logChange({ area: "invoice", action: "updated", recordId: id, label: invoice.number, sponsorId: sponsor.id, before, after: invoice })
    return res.status(200).json({ ...invoice, createdSponsor })
  } catch (error) {
    return serverError(res, error)
  }
}

// Undo "Mark paid" (e.g. clicked by mistake): removes the donation it recorded and makes the
// invoice unpaid again. A sponsor created by Mark paid is kept, in case it has other records.
const markUnpaid = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid invoice id" })

  try {
    const before = await prisma.invoice.findUnique({ where: { id } })
    if (!before) return res.status(404).json({ error: "Invoice not found" })
    if (before.status !== "PAID") return res.status(400).json({ error: "This invoice isn't marked paid" })

    const { invoice, removed } = await prisma.$transaction(async (tx) => {
      const removed = before.donationId
        ? await tx.donation.findUnique({ where: { id: before.donationId }, include: { sponsor: { select: { name: true } } } })
        : null
      if (removed) await tx.donation.delete({ where: { id: removed.id } })
      const invoice = await tx.invoice.update({
        where: { id },
        data: { status: "UNPAID", paidAt: null, donationId: null },
        include: WITH_SPONSOR,
      })
      return { invoice, removed }
    })

    if (removed) await logChange({ area: "donation", action: "deleted", recordId: removed.id, label: removed.sponsor.name, sponsorId: removed.sponsorId, before: removed })
    await logChange({ area: "invoice", action: "updated", recordId: id, label: invoice.number, sponsorId: invoice.sponsorId, before, after: invoice })
    return res.status(200).json(invoice)
  } catch (error) {
    return serverError(res, error)
  }
}

// Cancel an unpaid invoice. It's kept (and its number isn't reused) so there's a record.
const voidInvoice = async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid invoice id" })

  try {
    const before = await prisma.invoice.findUnique({ where: { id } })
    if (!before) return res.status(404).json({ error: "Invoice not found" })
    if (before.status !== "UNPAID") return res.status(400).json({ error: "Only unpaid invoices can be voided" })

    const invoice = await prisma.invoice.update({ where: { id }, data: { status: "VOID" }, include: WITH_SPONSOR })
    await logChange({ area: "invoice", action: "updated", recordId: id, label: invoice.number, sponsorId: invoice.sponsorId, before, after: invoice })
    return res.status(200).json(invoice)
  } catch (error) {
    return serverError(res, error)
  }
}

export { getInvoices, getInvoice, createInvoice, updateInvoice, markPaid, markUnpaid, voidInvoice }
