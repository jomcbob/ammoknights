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

// The team's mailing address (all fields sent every time)
const parseMailingAddressInput = (body) => {
  const text = (value) => String(value ?? "").trim()
  const data = {
    locationName: text(body?.locationName),
    careOf: text(body?.careOf),
    street: text(body?.street),
    city: text(body?.city),
    state: text(body?.state).toUpperCase(),
    zip: text(body?.zip),
  }

  if (data.locationName.length > 100) return { error: "Location name must be 100 characters or less" }
  if (data.careOf.length > 100) return { error: "C/O must be 100 characters or less" }
  if (!data.street || data.street.length > 150) return { error: "Street address is required (150 characters or less)" }
  if (!data.city || data.city.length > 80) return { error: "City is required (80 characters or less)" }
  if (!/^[A-Z]{2}$/.test(data.state)) return { error: "State must be the 2-letter abbreviation, e.g. ID" }
  if (!/^\d{5}(-\d{4})?$/.test(data.zip)) return { error: "ZIP must be 5 digits (or ZIP+4, e.g. 83401-1234)" }

  return { data }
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

// Robot fields. partial = true for edits (missing fields are left alone).
const MAX_ROBOT_PHOTOS = 40
const MAX_CAD_LINKS = 10
const MAX_HIGHLIGHTS = 15

// Accepts any normal YouTube link (watch, youtu.be, shorts, embed, live) and returns
// "https://www.youtube.com/watch?v=<id>", or null if it isn't a YouTube video link
const normalizeYouTube = (value) => {
  let url
  try {
    url = new URL(String(value).trim())
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, "")
  let id = null
  if (host === "youtu.be") id = url.pathname.slice(1)
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] ?? null
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : null
}

const parseRobotInput = (body, { partial = false } = {}) => {
  const {
    name, year, game, summary, description, coverImage, coverImageAlt,
    photos, cadLinks, viewerUrl, highlights, isVisible, gameVideoUrl, robotVideoUrl,
  } = body ?? {}
  const data = {}

  if (!partial && (!name || year === undefined || year === "")) {
    return { error: "Name and year are required" }
  }

  if (name !== undefined) {
    const trimmed = String(name).trim()
    if (!trimmed || trimmed.length > 80) return { error: "Name must be 1 to 80 characters" }
    data.name = trimmed
  }

  if (year !== undefined) {
    const value = Number(year)
    const latest = new Date().getFullYear() + 1
    // The team was founded in 2005
    if (year === "" || !Number.isInteger(value) || value < 2005 || value > latest) {
      return { error: `Year must be between 2005 and ${latest}` }
    }
    data.year = value
  }

  for (const [key, value, max] of [["game", game, 80], ["summary", summary, 300], ["coverImageAlt", coverImageAlt, 200]]) {
    if (value === undefined) continue
    const text = String(value).trim()
    if (text.length > max) return { error: `${key === "coverImageAlt" ? "Cover photo description" : key[0].toUpperCase() + key.slice(1)} must be ${max} characters or less` }
    data[key] = text
  }

  if (description !== undefined) {
    const text = String(description).replace(/\r\n/g, "\n").trim()
    if (text.length > 10_000) return { error: "Description must be 10,000 characters or less" }
    data.description = text
  }

  if (coverImage !== undefined) {
    if (coverImage && !isMediaRef(coverImage)) return { error: "Cover photo must be an https:// link" }
    data.coverImage = coverImage || ""
  }

  if (viewerUrl !== undefined) {
    if (viewerUrl && !isMediaRef(viewerUrl)) return { error: "3D viewer link must start with https://" }
    data.viewerUrl = viewerUrl || ""
  }

  for (const [key, value, label] of [["gameVideoUrl", gameVideoUrl, "game video"], ["robotVideoUrl", robotVideoUrl, "robot video"]]) {
    if (value === undefined) continue
    if (!value) {
      data[key] = ""
      continue
    }
    const normalized = normalizeYouTube(value)
    if (!normalized) return { error: `The ${label} must be a YouTube video link` }
    data[key] = normalized
  }

  // The gallery: photos and uploaded videos
  if (photos !== undefined) {
    if (!Array.isArray(photos)) return { error: "Photos must be a list" }
    if (photos.length > MAX_ROBOT_PHOTOS) return { error: `A robot can have up to ${MAX_ROBOT_PHOTOS} photos and videos` }
    const list = []
    for (const photo of photos) {
      if (!photo || !isMediaRef(photo.url)) return { error: "Each photo or video must be an https:// link" }
      const alt = String(photo.alt ?? "").trim()
      if (alt.length > 200) return { error: "Photo and video descriptions must be 200 characters or less" }
      const type = photo.type === "video" ? "video" : "image"
      list.push({ url: String(photo.url), alt, type })
    }
    data.photos = list
  }

  if (cadLinks !== undefined) {
    if (!Array.isArray(cadLinks)) return { error: "CAD links must be a list" }
    if (cadLinks.length > MAX_CAD_LINKS) return { error: `A robot can have up to ${MAX_CAD_LINKS} CAD links` }
    const list = []
    for (const link of cadLinks) {
      const label = String(link?.label ?? "").trim()
      const url = String(link?.url ?? "").trim()
      if (!label && !url) continue
      if (!label || label.length > 80) return { error: "Each CAD link needs a name of up to 80 characters" }
      if (!isMediaRef(url)) return { error: `The link for "${label}" must start with https://` }
      list.push({ label, url })
    }
    data.cadLinks = list
  }

  if (highlights !== undefined) {
    if (!Array.isArray(highlights)) return { error: "Highlights must be a list" }
    const list = highlights.map((h) => String(h).trim()).filter(Boolean)
    if (list.length > MAX_HIGHLIGHTS) return { error: `A robot can have up to ${MAX_HIGHLIGHTS} highlights` }
    if (list.some((h) => h.length > 150)) return { error: "Each highlight must be 150 characters or less" }
    data.highlights = list
  }

  if (isVisible !== undefined) {
    if (typeof isVisible !== "boolean") return { error: "Visibility must be true or false" }
    data.isVisible = isVisible
  }

  return { data }
}

// Invoice fields (Sponsorship → Create Invoice). partial = true for edits.
const INVOICE_TEXT_LIMITS = {
  billToName: ["Bill-to name", 120],
  contactName: ["Contact name", 120],
  email: ["Email", 200],
  billingAddress: ["Billing address", 500],
  poNumber: ["PO number", 60],
  description: ["Description", 200],
  tierName: ["Sponsorship level", 40],
  notes: ["Notes", 1000],
}

// "2026-12-05" -> midnight UTC that day (like donation dates), or null if it isn't a date
const parseDay = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

const parseInvoiceInput = (body, { partial = false } = {}) => {
  const input = body ?? {}
  const data = {}

  if (!partial && (!input.billToName || !input.description || input.amount === undefined || !input.issuedAt || !input.dueAt)) {
    return { error: "Bill-to name, description, amount and both dates are required" }
  }

  for (const [key, [label, max]] of Object.entries(INVOICE_TEXT_LIMITS)) {
    if (input[key] === undefined) continue
    const text = String(input[key]).replace(/\r\n/g, "\n").trim()
    if ((key === "billToName" || key === "description") && !text) return { error: `${label} can't be empty` }
    if (text.length > max) return { error: `${label} must be ${max} characters or less` }
    data[key] = text
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { error: "Email doesn't look right" }

  if (input.amount !== undefined) {
    const amount = Number(input.amount)
    if (input.amount === "" || !Number.isInteger(amount) || amount < 1 || amount > 10_000_000) {
      return { error: "Amount must be a whole number of dollars, at least $1" }
    }
    data.amount = amount
  }

  for (const key of ["issuedAt", "dueAt"]) {
    if (input[key] === undefined) continue
    const day = parseDay(input[key])
    if (!day) return { error: `${key === "issuedAt" ? "Invoice date" : "Due date"} isn't a valid date` }
    data[key] = day
  }
  if (data.issuedAt && data.dueAt && data.dueAt < data.issuedAt) return { error: "The due date can't be before the invoice date" }

  if (input.sponsorId !== undefined) {
    if (input.sponsorId === null || input.sponsorId === "") data.sponsorId = null
    else {
      const id = parseId(input.sponsorId)
      if (!id) return { error: "Invalid sponsor" }
      data.sponsorId = id
    }
  }

  return { data }
}

export {
  parseDay,
  parseInvoiceInput,
  normalizeYouTube,
  parseRobotInput,
  parseTierInput,
  parseTeamStatsInput,
  parseMailingAddressInput,
  parseHeroInput,
  parseId,
  parseSponsorInput,
  parseDonationInput,
  parseNoteInput,
  parseMentorInput,
  parseSectionInput,
}
