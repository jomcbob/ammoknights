const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"

// Returns the list of sponsors. Throws an Error if the request fails.
const getAllSponsors = async () => {
  const response = await fetch(`${API_URL}/sponsors`)
  const data = await response.json().catch(() => null)

  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data?.error || "Failed to load sponsors")
  }

  return data
}

// Returns the current mentors. Throws an Error if the request fails.
const getMentors = async () => {
  const response = await fetch(`${API_URL}/mentors`)
  const data = await response.json().catch(() => null)

  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data?.error || "Failed to load mentors")
  }

  return data
}

// Returns the visible home page sections in display order. Throws an Error if the request fails.
const getSections = async () => {
  const response = await fetch(`${API_URL}/sections`)
  const data = await response.json().catch(() => null)

  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data?.error || "Failed to load sections")
  }

  return data
}

// Returns { videoUrl, posterUrl } for the home page hero. Throws an Error if the request fails.
const getHero = async () => {
  const response = await fetch(`${API_URL}/hero`)
  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.videoUrl) {
    throw new Error(data?.error || "Failed to load hero video")
  }

  return data
}

// Returns { studentCount, mentorCount } for the team. Throws an Error if the request fails.
const getTeamStats = async () => {
  const response = await fetch(`${API_URL}/team-stats`)
  const data = await response.json().catch(() => null)

  if (!response.ok || typeof data?.studentCount !== "number") {
    throw new Error(data?.error || "Failed to load team stats")
  }

  return data
}

// Returns the sponsorship tiers, lowest first. Each has name, minAmount, maxAmount
// (null for the top tier), color, description, benefits, featured, listedOnSite,
// inCarousel and isTitle. Throws an Error if the request fails.
const getTiers = async () => {
  const response = await fetch(`${API_URL}/tiers`)
  const data = await response.json().catch(() => null)

  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data?.error || "Failed to load sponsorship tiers")
  }

  return data
}

// Returns the visible robots, newest season first (card fields only). Throws an Error if the request fails.
const getRobots = async () => {
  const response = await fetch(`${API_URL}/robots`)
  const data = await response.json().catch(() => null)

  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data?.error || "Failed to load robots")
  }

  return data
}

// Returns one robot's page by its address (e.g. "2025-iron-lancer"), or null if there's
// no such robot. Throws an Error if the request fails for another reason.
const getRobot = async (slug) => {
  const response = await fetch(`${API_URL}/robots/${encodeURIComponent(slug)}`)
  if (response.status === 404) return null
  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.slug) {
    throw new Error(data?.error || "Failed to load robot")
  }

  return data
}

// Where sponsors mail checks (edited in the admin panel): { lines: ["3836 Heath Circle", "Idaho Falls, ID 83401"], ... }
const getMailingAddress = async () => {
  const response = await fetch(`${API_URL}/mailing-address`)
  const data = await response.json().catch(() => null)

  if (!response.ok || !Array.isArray(data?.lines)) {
    throw new Error(data?.error || "Failed to load mailing address")
  }

  return data
}

export {
  getMailingAddress,
  getRobots,
  getRobot,
  getTiers,
  getTeamStats,
  getHero,
  getAllSponsors,
  getMentors,
  getSections,
}
