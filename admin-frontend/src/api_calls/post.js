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

export {
  addSection,
  addSponsor,
  addMentor,
  addDonation,
  addNote,
}
