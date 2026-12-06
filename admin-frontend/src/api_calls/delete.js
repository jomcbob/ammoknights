import apiFetch from "./client"

// Also deletes all of the sponsor's donations and notes
const deleteSponsor = (id) => apiFetch(`/sponsors/${id}`, { method: "DELETE" })

const deleteDonation = (id) => apiFetch(`/donations/${id}`, { method: "DELETE" })

const deleteNote = (id) => apiFetch(`/notes/${id}`, { method: "DELETE" })

const deleteMentor = (id) => apiFetch(`/mentors/${id}`, { method: "DELETE" })

const deleteSection = (id) => apiFetch(`/sections/${id}`, { method: "DELETE" })

// Also deletes its photos from Cloudinary
const deleteRobot = (id) => apiFetch(`/robots/${id}`, { method: "DELETE" })

export {
  deleteRobot,
  deleteSection,
  deleteSponsor,
  deleteMentor,
  deleteDonation,
  deleteNote,
}
