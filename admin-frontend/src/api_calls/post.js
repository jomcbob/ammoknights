import apiFetch from "./client"

// sponsor: { name, email, logo, websiteUrl, donation?: { amount, type, donatedAt, description } }
const addSponsor = (sponsor) =>
  apiFetch("/sponsors", { method: "POST", body: sponsor })

// donation: { amount, type, donatedAt, description }
const addDonation = (sponsorId, donation) =>
  apiFetch(`/sponsors/${sponsorId}/donations`, { method: "POST", body: donation })

const addNote = (sponsorId, body) =>
  apiFetch(`/sponsors/${sponsorId}/notes`, { method: "POST", body: { body } })

// mentor: { name, bio, startYear, isCurrent, photo }
const addMentor = (mentor) =>
  apiFetch("/mentors", { method: "POST", body: mentor })

// section: { title, content, image, imageAlt, isVisible }. New sections go at the bottom.
const addSection = (section) =>
  apiFetch("/sections", { method: "POST", body: section })

// Puts a tier change from the history back. Returns the full updated tier list.
const restoreChange = (historyId) =>
  apiFetch(`/admin/history/${historyId}/restore`, { method: "POST" })

// robot: { name, year, game, summary, description, coverImage, coverImageAlt,
//          photos: [{ url, alt }], cadLinks: [{ label, url }], viewerUrl, highlights: [], isVisible }
const addRobot = (robot) =>
  apiFetch("/robots", { method: "POST", body: robot })

// invoice: { sponsorId?, billToName, contactName, email, billingAddress, poNumber,
//            description, tierName, amount, issuedAt: "YYYY-MM-DD", dueAt: "YYYY-MM-DD", notes }
// Returns the saved invoice with its new number.
const addInvoice = (invoice) => apiFetch("/admin/invoices", { method: "POST", body: invoice })

// Marks an invoice paid and records the donation. Returns the updated invoice (+ createdSponsor).
const markInvoicePaid = (id, paidAt, type = "CASH") =>
  apiFetch(`/admin/invoices/${id}/pay`, { method: "POST", body: { paidAt, type } })

// Undoes "Mark paid" and removes the donation it recorded
const markInvoiceUnpaid = (id) => apiFetch(`/admin/invoices/${id}/unpay`, { method: "POST" })

const voidInvoice = (id) => apiFetch(`/admin/invoices/${id}/void`, { method: "POST" })

export {
  addInvoice,
  markInvoicePaid,
  markInvoiceUnpaid,
  voidInvoice,
  addRobot,
  restoreChange,
  addSection,
  addSponsor,
  addMentor,
  addDonation,
  addNote,
}
