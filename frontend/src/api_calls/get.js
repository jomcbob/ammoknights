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

export {
  getHero,
  getAllSponsors,
  getMentors,
  getSections,
}
