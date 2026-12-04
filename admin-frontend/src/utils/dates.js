// Donation dates are stored as midnight UTC, so always format and compare in UTC
// to avoid showing the day before in US time zones.

// "2026-03-14T00:00:00.000Z" -> "2026-03-14" (for <input type="date">)
const toDateInputValue = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "")

const todayInputValue = () => {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

// For donation dates (a calendar day)
const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })

// For moments in time like when a note was written (shown in your local time)
const formatDateTime = (value) =>
  new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })

export { toDateInputValue, todayInputValue, formatDate, formatDateTime }
