import { prisma } from "./prisma.js"

// Change history for the admin panel (the ChangeLog table).
// Every admin save or delete calls logChange, so the team can see what changed, when,
// and what it was before.

// The fields worth recording for each kind of thing
const FIELDS = {
  sponsor: ["name", "email", "logo", "websiteUrl"],
  donation: ["amount", "type", "donatedAt", "description"],
  note: ["body"],
  tier: ["name", "minAmount", "color", "description", "benefits", "featured", "listedOnSite", "inCarousel"],
  mentor: ["name", "bio", "startYear", "isCurrent", "photo"],
  section: ["title", "content", "image", "imageAlt", "isVisible"],
  hero: ["videoUrl", "posterUrl"],
  students: ["studentCount"],
  address: ["locationName", "careOf", "street", "city", "state", "zip"],
  invoice: ["billToName", "contactName", "email", "billingAddress", "poNumber", "description", "tierName", "amount", "issuedAt", "dueAt", "notes", "status", "paidAt"],
  robot: ["name", "year", "game", "summary", "description", "coverImage", "coverImageAlt", "photos", "cadLinks", "viewerUrl", "gameVideoUrl", "robotVideoUrl", "highlights", "isVisible"],
}

// Makes values JSON-friendly and comparable (dates become ISO strings)
const plain = (value) => {
  // Blank text and "nothing" mean the same thing, so they don't show up as a change
  if (value === undefined || value === "") return null
  if (value instanceof Date) return value.toISOString()
  return value
}

const same = (a, b) => JSON.stringify(plain(a)) === JSON.stringify(plain(b))

// [{ field, before, after }] for every field that differs between two versions of a row.
// Pass null for `before` when something was created, or null for `after` when deleted.
const diff = (area, before, after) =>
  FIELDS[area]
    .filter((field) => !same(before?.[field], after?.[field]))
    .map((field) => ({ field, before: plain(before?.[field]), after: plain(after?.[field]) }))

// Saves one history entry. Never throws: a problem writing history must not undo or
// fail the change the person just made, so it's only logged to the server console.
// `extra` is a list of extra { field, before, after } lines (e.g. sponsors who changed tier).
const logChange = async ({ area, action, recordId = null, label, sponsorId = null, before = null, after = null, extra = [], restoredFrom = null }) => {
  try {
    const changes = [...diff(area, before, after), ...extra]
    // Saving a form without changing anything isn't worth a history entry
    if (changes.length === 0) return null
    return await prisma.changeLog.create({
      data: { area, action, recordId, label: String(label ?? "").slice(0, 200), sponsorId, changes, restoredFrom },
    })
  } catch (error) {
    console.error("Could not save change history:", error)
    return null
  }
}

export { FIELDS, diff, logChange }
