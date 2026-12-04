import apiFetch from "./client"

// Also deletes all of the sponsor's donations and notes
const deleteSponsor = (id) => apiFetch(`/sponsors/${id}`, { method: "DELETE" })

const deleteDonation = (id) => apiFetch(`/donations/${id}`, { method: "DELETE" })

const deleteNote = (id) => apiFetch(`/notes/${id}`, { method: "DELETE" })

const deleteMentor = (id) => apiFetch(`/mentors/${id}`, { method: "DELETE" })

const deleteSection = (id) => apiFetch(`/sections/${id}`, { method: "DELETE" })

export {
  deleteSection,
  deleteSponsor,
  deleteMentor,
  deleteDonation,
  deleteNote,
}
