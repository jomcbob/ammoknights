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

// Images and videos must be full https links (e.g. Cloudinary), so they load on
// both the public site and the admin panel without mixed-content errors
const isMediaRef = (value) => isHttpUrl(value) && String(value).startsWith("https://")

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
    if (image && !isMediaRef(image)) return { error: "Image must be an https:// link" }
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

// Home page hero video. Both fields must be https links.
const parseHeroInput = (body) => {
  const { videoUrl, posterUrl } = body ?? {}
  const data = {}

  if (videoUrl !== undefined) {
    if (!videoUrl || !isMediaRef(videoUrl)) {
      return { error: "Video must be an https:// link" }
    }
    data.videoUrl = videoUrl
  }

  if (posterUrl !== undefined) {
    if (posterUrl && !isMediaRef(posterUrl)) {
      return { error: "Poster image must be an https:// link" }
    }
    data.posterUrl = posterUrl || ""
  }

  return { data }
}

// Team numbers. studentCount must be a whole number from 0 to 1000.
const parseTeamStatsInput = (body) => {
  const { studentCount } = body ?? {}
  const count = Number(studentCount)

  if (studentCount === undefined || studentCount === "" || !Number.isInteger(count) || count < 0 || count > 1000) {
    return { error: "Number of students must be a whole number from 0 to 1000" }
  }

  return { data: { studentCount: count } }
}

// Sponsor tier edits (all fields optional). Tiers can be edited but not added or removed.
const MAX_TIER_BENEFITS = 20

const parseTierInput = (body) => {
  const { name, minAmount, color, description, benefits, featured, listedOnSite, inCarousel } = body ?? {}
  const data = {}

  if (name !== undefined) {
    const trimmed = String(name).trim()
    if (!trimmed || trimmed.length > 40) return { error: "Tier name must be 1 to 40 characters" }
    data.name = trimmed
  }

  if (minAmount !== undefined) {
    const amount = Number(minAmount)
    if (minAmount === "" || !Number.isInteger(amount) || amount < 1 || amount > 10_000_000) {
      return { error: "Minimum amount must be a whole number of dollars, at least $1" }
    }
    data.minAmount = amount
  }

  if (color !== undefined) {
    if (!/^#[0-9a-fA-F]{6}$/.test(String(color))) return { error: "Color must look like #155A8A" }
    data.color = String(color).toUpperCase()
  }

  if (description !== undefined) {
    const text = String(description).trim()
    if (text.length > 300) return { error: "Description must be 300 characters or less" }
    data.description = text
  }

  if (benefits !== undefined) {
    if (!Array.isArray(benefits)) return { error: "Benefits must be a list" }
    const list = benefits.map((b) => String(b).trim()).filter(Boolean)
    if (list.length > MAX_TIER_BENEFITS) return { error: `A tier can have up to ${MAX_TIER_BENEFITS} benefits` }
    if (list.some((b) => b.length > 200)) return { error: "Each benefit must be 200 characters or less" }
    data.benefits = list
  }

  for (const [key, value] of Object.entries({ featured, listedOnSite, inCarousel })) {
    if (value === undefined) continue
    if (typeof value !== "boolean") return { error: `${key} must be true or false` }
    data[key] = value
  }

  if (Object.keys(data).length === 0) return { error: "Nothing to change" }

  return { data }
}

export {
  parseTierInput,
  parseTeamStatsInput,
  parseHeroInput,
  parseId,
  parseSponsorInput,
  parseDonationInput,
  parseNoteInput,
  parseMentorInput,
  parseSectionInput,
}
