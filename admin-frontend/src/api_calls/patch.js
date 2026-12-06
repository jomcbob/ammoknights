import apiFetch from "./client"

// Only the fields you pass are changed
const updateSponsor = (id, changes) =>
  apiFetch(`/sponsors/${id}`, { method: "PATCH", body: changes })

const updateDonation = (id, changes) =>
  apiFetch(`/donations/${id}`, { method: "PATCH", body: changes })

const updateNote = (id, body) =>
  apiFetch(`/notes/${id}`, { method: "PATCH", body: { body } })

const updateMentor = (id, changes) =>
  apiFetch(`/mentors/${id}`, { method: "PATCH", body: changes })

const updateSection = (id, changes) =>
  apiFetch(`/sections/${id}`, { method: "PATCH", body: changes })

// ids: every section id in the new top-to-bottom order. Returns the reordered sections.
const reorderSections = (ids) =>
  apiFetch("/sections/order", { method: "PUT", body: { ids } })

// changes: { videoUrl?, posterUrl? }
const updateHero = (changes) =>
  apiFetch("/hero", { method: "PATCH", body: changes })

// Returns the full updated tier list (one tier's minimum changes the range of the tier below)
const updateTier = (id, changes) =>
  apiFetch(`/tiers/${id}`, { method: "PATCH", body: changes })

const updateTeamStats = (changes) =>
  apiFetch("/team-stats", { method: "PATCH", body: changes })

const updateRobot = (id, changes) =>
  apiFetch(`/robots/${id}`, { method: "PATCH", body: changes })

// Only unpaid invoices can be edited
const updateInvoice = (id, changes) =>
  apiFetch(`/admin/invoices/${id}`, { method: "PATCH", body: changes })

export {
  updateInvoice,
  updateRobot,
  updateTier,
  updateTeamStats,
  updateHero,
  updateSection,
  reorderSections,
  updateSponsor,
  updateMentor,
  updateDonation,
  updateNote,
}
