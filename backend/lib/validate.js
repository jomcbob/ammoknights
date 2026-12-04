// Small helpers for checking request input. Each parser returns { data } or { error }.

const DONATION_TYPES = ["CASH", "SERVICE"]

const isHttpUrl = (value) => {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

const parseId = (value) => {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

// Sponsor contact/profile fields. partial = true for edits (missing fields are left alone).
const parseSponsorInput = (body, { partial = false } = {}) => {
  const { name, email, logo, websiteUrl } = body ?? {}
  const data = {}

  if (!partial && (!name || !email)) {
    return { error: "Name and email are required" }
  }

  if (name !== undefined) {
    if (!String(name).trim()) return { error: "Name can't be empty" }
    data.name = String(name).trim()
  }

  if (email !== undefined) {
    if (!String(email).trim()) return { error: "Email can't be empty" }
    data.email = String(email).trim()
  }

  if (websiteUrl !== undefined) {
    if (websiteUrl && !isHttpUrl(websiteUrl)) {
      return { error: "Website URL must start with http:// or https://" }
    }
    data.websiteUrl = websiteUrl || ""
  }

  if (logo !== undefined) {
    if (logo && !isHttpUrl(logo)) return { error: "Logo must be a valid image URL" }
    data.logo = logo || ""
  }

  if (!partial) {
    data.logo ??= ""
    data.websiteUrl ??= ""
  }

  return { data }
}

// One donation. partial = true for edits.
const parseDonationInput = (body, { partial = false } = {}) => {
  const { amount, type, donatedAt, description } = body ?? {}
  const data = {}

  if (!partial && (amount === undefined || amount === "")) {
    return { error: "Donation amount is required" }
  }

  if (amount !== undefined) {
    const value = Number(amount)
    if (amount === "" || !Number.isInteger(value) || value < 0) {
      return { error: "Donation amount must be a whole number of dollars" }
    }
    data.amount = value
  }

  if (type !== undefined) {
    if (!DONATION_TYPES.includes(type)) return { error: "Donation type must be CASH or SERVICE" }
    data.type = type
  }

  if (donatedAt !== undefined && donatedAt !== "") {
    const date = new Date(donatedAt)
    if (Number.isNaN(date.getTime())) return { error: "Donation date is not a valid date" }
    data.donatedAt = date
  }

  if (description !== undefined) {
    data.description = String(description).trim()
  }

  return { data }
}

const parseNoteInput = (body) => {
  const text = String(body?.body ?? "").trim()
  if (!text) return { error: "Note can't be empty" }
  return { data: { body: text } }
}

// Mentor fields. partial = true for edits (missing fields are left alone).
const parseMentorInput = (body, { partial = false } = {}) => {
  const { name, bio, startYear, isCurrent, photo } = body ?? {}
  const data = {}

  if (!partial && (!name || !bio || startYear === undefined || startYear === "")) {
    return { error: "Name, start year and bio are required" }
  }

  if (name !== undefined) {
    if (!String(name).trim()) return { error: "Name can't be empty" }
    data.name = String(name).trim()
  }

  if (bio !== undefined) {
    if (!String(bio).trim()) return { error: "Bio can't be empty" }
    data.bio = String(bio).trim()
  }

  if (startYear !== undefined) {
    const year = Number(startYear)
    const thisYear = new Date().getFullYear()
    // The team was founded in 2005
    if (startYear === "" || !Number.isInteger(year) || year < 2005 || year > thisYear) {
      return { error: `Start year must be between 2005 and ${thisYear}` }
    }
    data.startYear = year
  }

  if (isCurrent !== undefined) {
    if (typeof isCurrent !== "boolean") return { error: "Status must be current or past" }
    data.isCurrent = isCurrent
  }

  if (photo !== undefined) {
    if (photo && !isHttpUrl(photo)) return { error: "Photo must be a valid image URL" }
    data.photo = photo || ""
  }

  return { data }
}

// Images and videos can be a full URL (uploaded) or a path to a file in the website's public folder, e.g. /teamphotos/pit.jpg
const isMediaRef = (value) => isHttpUrl(value) || /^\/[^/]/.test(value)

// Home page section fields. partial = true for edits.
const parseSectionInput = (body, { partial = false } = {}) => {
  const { title, content, image, imageAlt, isVisible } = body ?? {}
  const data = {}

  if (!partial && !title) return { error: "Title is required" }

  if (title !== undefined) {
    if (!String(title).trim()) return { error: "Title can't be empty" }
    data.title = String(title).trim()
  }

  if (content !== undefined) {
    // Normalize line endings and trim, keeping blank lines between paragraphs
    data.content = String(content).replace(/\r\n/g, "\n").trim()
  }

  if (image !== undefined) {
    if (image && !isMediaRef(image)) return { error: "Image must be a URL or a path like /teamphotos/pit.jpg" }
    data.image = image || ""
  }

  if (imageAlt !== undefined) {
    data.imageAlt = String(imageAlt).trim()
  }

  if (isVisible !== undefined) {
    if (typeof isVisible !== "boolean") return { error: "Visibility must be true or false" }
    data.isVisible = isVisible
  }

  return { data }
}

// Home page hero video. Both fields can be a full URL or a path in the website's public folder.
const parseHeroInput = (body) => {
  const { videoUrl, posterUrl } = body ?? {}
  const data = {}

  if (videoUrl !== undefined) {
    if (!videoUrl || !isMediaRef(videoUrl)) {
      return { error: "Video must be a URL or a path like /hero-gameplay.mp4" }
    }
    data.videoUrl = videoUrl
  }

  if (posterUrl !== undefined) {
    if (posterUrl && !isMediaRef(posterUrl)) {
      return { error: "Poster image must be a URL or a path like /teamphotos/banner.jpg" }
    }
    data.posterUrl = posterUrl || ""
  }

  return { data }
}

export {
  parseHeroInput,
  parseId,
  parseSponsorInput,
  parseDonationInput,
  parseNoteInput,
  parseMentorInput,
  parseSectionInput,
}
