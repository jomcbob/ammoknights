import { ORG } from "./org"
import { formatDate } from "./dates"
import { money } from "./donations"
import { loadMailingAddress } from "../hooks/useMailingAddress"

// Builds an invoice PDF in the browser (nothing is sent anywhere) and downloads it.
// invoice: a saved invoice from the API (number, dates, bill-to details, amount, status...)

const NAVY = [11, 41, 66]
const MUTED = [95, 110, 122]
const LINE = [221, 227, 232]

let logoData = null
const loadLogo = async () => {
  if (logoData) return logoData
  try {
    const blob = await (await fetch("/logo-invoice.png")).blob()
    logoData = await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.readAsDataURL(blob)
    })
  } catch {
    logoData = null
  }
  return logoData
}

const buildInvoicePdf = async (invoice) => {
  // jsPDF is big, so it's only downloaded the first time someone makes a PDF
  const { jsPDF } = await import("jspdf")
  // Throws if the address can't be loaded, so a PDF is never made without it
  const orgAddress = (await loadMailingAddress()).lines
  const doc = new jsPDF({ unit: "pt", format: "letter" })
  const W = doc.internal.pageSize.getWidth()
  const M = 54 // page margin
  let y = 54

  const text = (value, x, top, { size = 10, bold = false, color = [20, 32, 43], align = "left", maxWidth } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal")
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = maxWidth ? doc.splitTextToSize(String(value), maxWidth) : [String(value)]
    doc.text(lines, x, top, { align, baseline: "top" })
    return top + lines.length * size * 1.3
  }

  // ---------- Header: logo + nonprofit on the left, INVOICE on the right ----------
  const logo = await loadLogo()
  if (logo) doc.addImage(logo, "PNG", M, y, 50, 53)
  const fromX = logo ? M + 64 : M
  let fy = text(ORG.legalName, fromX, y + 2, { size: 12, bold: true })
  fy = text(ORG.teamName, fromX, fy, { size: 9, color: MUTED })
  for (const line of orgAddress) fy = text(line, fromX, fy, { size: 9, color: MUTED })
  fy = text(ORG.email, fromX, fy, { size: 9, color: MUTED })

  text("INVOICE", W - M, y, { size: 26, bold: true, color: NAVY, align: "right" })
  const meta = [
    ["Invoice #", invoice.number],
    ["Date", formatDate(invoice.issuedAt)],
    ["Due", formatDate(invoice.dueAt)],
    ...(invoice.poNumber ? [["PO #", invoice.poNumber]] : []),
  ]
  let my = y + 38
  for (const [label, value] of meta) {
    text(label, W - M - 110, my, { size: 9, color: MUTED })
    text(value, W - M, my, { size: 9, bold: true, align: "right" })
    my += 14
  }

  y = Math.max(fy, my) + 22
  doc.setDrawColor(...LINE)
  doc.setLineWidth(1)
  doc.line(M, y, W - M, y)
  y += 20

  // ---------- Bill to ----------
  text("BILL TO", M, y, { size: 8, bold: true, color: MUTED })
  y += 14
  y = text(invoice.billToName, M, y, { size: 12, bold: true, maxWidth: 300 })
  if (invoice.contactName) y = text(`Attn: ${invoice.contactName}`, M, y, { size: 10, maxWidth: 300 })
  for (const line of invoice.billingAddress.split("\n").filter(Boolean)) y = text(line, M, y, { size: 10, maxWidth: 300 })
  if (invoice.email) y = text(invoice.email, M, y, { size: 10, color: MUTED, maxWidth: 300 })
  y += 24

  // ---------- Line item ----------
  doc.setFillColor(244, 246, 248)
  doc.rect(M, y, W - 2 * M, 24, "F")
  text("DESCRIPTION", M + 10, y + 8, { size: 8, bold: true, color: MUTED })
  text("AMOUNT", W - M - 10, y + 8, { size: 8, bold: true, color: MUTED, align: "right" })
  y += 34
  const descEnd = text(invoice.description, M + 10, y, { size: 10, maxWidth: W - 2 * M - 140 })
  text(money(invoice.amount), W - M - 10, y, { size: 10, align: "right" })
  y = descEnd + 12
  doc.line(M, y, W - M, y)
  y += 14
  text("Total due", W - M - 140, y, { size: 11, bold: true })
  text(money(invoice.amount), W - M - 10, y, { size: 13, bold: true, color: NAVY, align: "right" })
  y += 26

  if (invoice.status === "PAID") {
    text(`PAID${invoice.paidAt ? ` on ${formatDate(invoice.paidAt)}` : ""}. Thank you!`, W - M - 10, y, { size: 11, bold: true, color: [30, 107, 62], align: "right" })
    y += 22
  } else if (invoice.status === "VOID") {
    text("VOID: this invoice has been cancelled.", W - M - 10, y, { size: 11, bold: true, color: [161, 42, 30], align: "right" })
    y += 22
  }
  y += 10

  // ---------- How to pay ----------
  const boxTop = y
  let by = boxTop + 14
  by = text("HOW TO PAY", M + 14, by, { size: 8, bold: true, color: MUTED }) + 4
  by = text(`Please make checks payable to ${ORG.legalName} and mail to:`, M + 14, by, { size: 10, maxWidth: W - 2 * M - 28 })
  by = text([ORG.legalName, ...orgAddress].join(", "), M + 14, by + 2, { size: 10, bold: true, maxWidth: W - 2 * M - 28 })
  by = text(`Please write ${invoice.number} in the memo line. Questions? Email ${ORG.email}.`, M + 14, by + 4, { size: 9, color: MUTED, maxWidth: W - 2 * M - 28 })
  doc.setDrawColor(...LINE)
  doc.roundedRect(M, boxTop, W - 2 * M, by - boxTop + 12, 6, 6, "S")
  y = by + 30

  // ---------- Notes ----------
  if (invoice.notes) {
    text("NOTES", M, y, { size: 8, bold: true, color: MUTED })
    y = text(invoice.notes, M, y + 14, { size: 10, maxWidth: W - 2 * M }) + 18
  }

  // ---------- Tax note + thank you (bottom of the page) ----------
  const H = doc.internal.pageSize.getHeight()
  const footTop = Math.max(y, H - 110)
  doc.line(M, footTop, W - M, footTop)
  let ty = text(
    `${ORG.legalName} is a 501(c)(3) nonprofit organization (EIN ${ORG.ein}). Your contribution is tax deductible to the extent allowed by law. Please keep this invoice and your payment record for your tax records.`,
    M, footTop + 12, { size: 8.5, color: MUTED, maxWidth: W - 2 * M },
  )
  text(`Thank you for supporting the ${ORG.teamName}!  ·  ${ORG.website}`, W / 2, ty + 10, { size: 9, bold: true, color: NAVY, align: "center" })

  return doc
}

// Builds and downloads e.g. "INV-2026-001 Acme Co.pdf"
const downloadInvoicePdf = async (invoice) => {
  const doc = await buildInvoicePdf(invoice)
  const safeName = invoice.billToName.replace(/[^\w .-]+/g, "").trim().slice(0, 40)
  doc.save(`${invoice.number}${safeName ? ` ${safeName}` : ""}.pdf`)
}

export { buildInvoicePdf, downloadInvoicePdf }
