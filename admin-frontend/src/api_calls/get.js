import apiFetch from "./client"

// Admin-only: every sponsor with all fields (including email and dates)
const getSponsors = () => apiFetch("/admin/sponsors")

const getSponsor = (id) => apiFetch(`/admin/sponsors/${id}`)

// Admin-only: every mentor, current and past
const getMentors = () => apiFetch("/admin/mentors")

const getMentor = (id) => apiFetch(`/admin/mentors/${id}`)

// Admin-only: every home page section, including hidden ones, in display order
const getSections = () => apiFetch("/admin/sections")

const getSection = (id) => apiFetch(`/admin/sections/${id}`)

// The hero is public, so this doesn't need a login, but it goes through the same client
const getHero = () => apiFetch("/hero", { auth: false })

// { studentCount, mentorCount, updatedAt }
const getTeamStats = () => apiFetch("/team-stats", { auth: false })

// Sponsorship tiers, lowest first, each with maxAmount (null for the top) and isTitle
const getTiers = () => apiFetch("/tiers", { auth: false })

// The change history, newest first. filters: { area?, recordId?, sponsorId?, page? }
// Returns { entries, total, page, pageSize }
const getHistory = (filters = {}) => {
  const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value != null && value !== ""))
  return apiFetch(`/admin/history${params.size ? `?${params}` : ""}`)
}

// Admin-only: every robot, including hidden ones, newest season first
const getRobots = () => apiFetch("/admin/robots")

const getRobot = (id) => apiFetch(`/admin/robots/${id}`)

// Admin-only: invoices, newest first (optionally only one sponsor's)
const getInvoices = (sponsorId) => apiFetch(`/admin/invoices${sponsorId ? `?sponsorId=${sponsorId}` : ""}`)

const getInvoice = (id) => apiFetch(`/admin/invoices/${id}`)

export {
  getInvoices,
  getInvoice,
  getRobots,
  getRobot,
  getHistory,
  getTiers,
  getHero,
  getTeamStats,
  getSections,
  getSection,
  getSponsors,
  getSponsor,
  getMentors,
  getMentor,
}
