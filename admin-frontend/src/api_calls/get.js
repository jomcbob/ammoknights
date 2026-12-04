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

export {
  getHero,
  getSections,
  getSection,
  getSponsors,
  getSponsor,
  getMentors,
  getMentor,
}
