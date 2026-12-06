import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { getHistory } from "../api_calls/get"
import { restoreChange } from "../api_calls/post"
import { formatDate, formatDateTime } from "../utils/dates"
import { money } from "../utils/donations"

// What each kind of change is called on this page
const AREAS = {
  tier: "Tier",
  sponsor: "Sponsor",
  donation: "Donation",
  note: "Sponsor note",
  section: "Home page section",
  hero: "Home page video",
  mentor: "Mentor",
  students: "Student count",
  address: "Mailing address",
  robot: "Robot",
  invoice: "Invoice",
}

const ACTIONS = {
  created: "Added",
  updated: "Changed",
  deleted: "Deleted",
  reordered: "Reordered",
  restored: "Put back",
}

const yesNo = (value) => (value ? "Yes" : "No")

// How to name and show each field. Fields not listed are shown as plain text.
const FIELDS = {
  name: { label: "Name" },
  locationName: { label: "Location name" },
  careOf: { label: "C/O" },
  street: { label: "Street" },
  city: { label: "City" },
  state: { label: "State" },
  zip: { label: "ZIP" },
  email: { label: "Email" },
  logo: { label: "Logo", kind: "link" },
  websiteUrl: { label: "Website", kind: "link" },
  amount: { label: "Amount", format: money },
  type: { label: "Type", format: (v) => (v === "SERVICE" ? "Service" : "Cash") },
  donatedAt: { label: "Date given", format: formatDate },
  description: { label: "Description" },
  body: { label: "Note" },
  minAmount: { label: "Minimum", format: money },
  color: { label: "Color", kind: "color" },
  benefits: { label: "Benefits", kind: "list" },
  featured: { label: "Featured badge", format: yesNo },
  listedOnSite: { label: "Listed on Sponsors page", format: yesNo },
  inCarousel: { label: "In logo carousel", format: yesNo },
  sponsorsMoved: { label: "Sponsors who changed tier", kind: "list" },
  bio: { label: "Bio" },
  startYear: { label: "Year started" },
  isCurrent: { label: "Status", format: (v) => (v ? "Current mentor" : "Past mentor") },
  photo: { label: "Photo", kind: "link" },
  title: { label: "Title" },
  content: { label: "Text" },
  image: { label: "Photo", kind: "link" },
  imageAlt: { label: "Photo description" },
  isVisible: { label: "On the website", format: (v) => (v ? "Shown" : "Hidden") },
  order: { label: "Order (top to bottom)", kind: "list" },
  videoUrl: { label: "Video", kind: "link" },
  posterUrl: { label: "Poster image", kind: "link" },
  studentCount: { label: "Students" },
  donations: { label: "Donations" },
  year: { label: "Season" },
  billToName: { label: "Bill to" },
  contactName: { label: "Contact" },
  billingAddress: { label: "Billing address" },
  poNumber: { label: "PO number" },
  tierName: { label: "Sponsorship level" },
  issuedAt: { label: "Invoice date", format: formatDate },
  dueAt: { label: "Due date", format: formatDate },
  paidAt: { label: "Paid on", format: formatDate },
  status: { label: "Status", format: (v) => ({ UNPAID: "Unpaid", PAID: "Paid", VOID: "Void" })[v] ?? v },
  game: { label: "Game" },
  summary: { label: "Short summary" },
  coverImage: { label: "Cover photo", kind: "link" },
  coverImageAlt: { label: "Cover photo description" },
  photos: { label: "Photos and videos", kind: "photos" },
  cadLinks: { label: "CAD links", kind: "cadLinks" },
  viewerUrl: { label: "3D viewer link", kind: "link" },
  gameVideoUrl: { label: "Game video (YouTube)", kind: "link" },
  robotVideoUrl: { label: "Robot video (YouTube)", kind: "link" },
  highlights: { label: "Highlights", kind: "list" },
  notes: { label: "Notes" },
}

const Value = ({ field, value }) => {
  const info = FIELDS[field] ?? {}
  if (value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) {
    return <span className="mutedText">(empty)</span>
  }
  if (info.kind === "link") {
    return <a href={value} target="_blank" rel="noreferrer" className="historyLink">{value}</a>
  }
  if (info.kind === "color") {
    return <span className="historyColor"><span style={{ background: value }} />{value}</span>
  }
  if (info.kind === "photos") {
    return (
      <ol className="historyList">
        {value.map((photo, i) => (
          <li key={i}>
            <a href={photo.url} target="_blank" rel="noreferrer" className="historyLink">{photo.type === "video" ? "Video" : "Photo"} {i + 1}</a>
            {photo.alt && <span className="mutedText"> · {photo.alt}</span>}
          </li>
        ))}
      </ol>
    )
  }
  if (info.kind === "cadLinks") {
    return (
      <ol className="historyList">
        {value.map((link, i) => (
          <li key={i}>{link.label}: <a href={link.url} target="_blank" rel="noreferrer" className="historyLink">{link.url}</a></li>
        ))}
      </ol>
    )
  }
  if (info.kind === "list") {
    return <ol className="historyList">{value.map((item, i) => <li key={i}>{item}</li>)}</ol>
  }
  return <span className="historyText">{info.format ? info.format(value) : String(value)}</span>
}

// One line like 'Minimum changed from $1,000 to $1,500', for short single-field changes
const headline = (entry) => {
  if (entry.action !== "updated" && entry.action !== "restored") return null
  const main = entry.changes.filter((c) => c.field !== "sponsorsMoved")
  if (main.length !== 1) return `${main.length} fields changed`
  const { field, before, after } = main[0]
  const info = FIELDS[field] ?? {}
  if (info.kind || typeof before === "string" && before.length > 40) return `${info.label ?? field} changed`
  const show = (v) => (v === null || v === "" ? "(empty)" : info.format ? info.format(v) : v)
  return `${info.label ?? field} changed from ${show(before)} to ${show(after)}`
}

const HistoryEntry = ({ entry, onRestored }) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const canPutBack = entry.area === "tier" && (entry.action === "updated" || entry.action === "restored")
  const showBefore = entry.action !== "created"
  const showAfter = entry.action !== "deleted"

  const putBack = async () => {
    const ok = window.confirm(
      `Put ${entry.label} back to how it was before this change?\n\n` +
      "This is a change to the tiers too, so only do it if the whole team has agreed. " +
      "Sponsors may move to a different tier on the website straight away."
    )
    if (!ok) return
    setBusy(true)
    setError("")
    try {
      await restoreChange(entry.id)
      onRestored()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <article className={`historyEntry ${entry.action}`}>
      <header className="historyEntryHeader">
        <div>
          <span className={`historyAction ${entry.action}`}>{ACTIONS[entry.action] ?? entry.action}</span>
          <strong>{AREAS[entry.area] ?? entry.area}: {entry.label}</strong>
          {headline(entry) && <span className="mutedText"> · {headline(entry)}</span>}
        </div>
        <time dateTime={entry.createdAt} className="mutedText">{formatDateTime(entry.createdAt)}</time>
      </header>

      {entry.restoredFrom && (
        <p className="mutedText small">Put back the change in entry #{entry.restoredFrom}.</p>
      )}

      <div className="tableWrapper">
        <table className="sponsorTable historyTable">
          <thead>
            <tr>
              <th>What</th>
              {showBefore && <th>Before</th>}
              {showAfter && <th>After</th>}
            </tr>
          </thead>
          <tbody>
            {entry.changes.map((change) => (
              <tr key={change.field}>
                <td>{FIELDS[change.field]?.label ?? change.field}</td>
                {showBefore && <td><Value field={change.field} value={change.before} /></td>}
                {showAfter && <td><Value field={change.field} value={change.after} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="historyEntryFooter">
        <span className="mutedText small">#{entry.id}</span>
        {entry.area === "invoice" && <Link to={`/sponsors/invoices/${entry.recordId}`}>Open invoice</Link>}
        {entry.sponsorId && <Link to={`/sponsors/${entry.sponsorId}`}>Open sponsor</Link>}
        {entry.area === "sponsor" && entry.action !== "deleted" && <Link to={`/sponsors/${entry.recordId}`}>Open sponsor</Link>}
        {canPutBack && (
          <button className="secondaryButton" onClick={putBack} disabled={busy}>
            {busy ? "Putting back..." : "Put back"}
          </button>
        )}
      </footer>
      {error && <p className="formMessage">{error}</p>}
    </article>
  )
}

// History: every change made in the admin panel, newest first
const History = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState("")
  const [reload, setReload] = useState(0)

  const area = searchParams.get("area") ?? ""
  const recordId = searchParams.get("recordId") ?? ""
  const sponsorId = searchParams.get("sponsorId") ?? ""
  const page = Number(searchParams.get("page")) || 1

  useEffect(() => {
    let cancelled = false
    getHistory({ area, recordId, sponsorId, page })
      .then((result) => {
        if (cancelled) return
        setData(result)
        setError("")
      })
      .catch((err) => !cancelled && setError(err.message))
    return () => { cancelled = true }
  }, [area, recordId, sponsorId, page, reload])

  const setFilter = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    // A new filter starts from the first page; a new area drops the "one item" filters
    next.delete("page")
    if (key === "area") {
      next.delete("recordId")
      next.delete("sponsorId")
    }
    setSearchParams(next)
  }

  const setPage = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value > 1) next.set("page", value)
    else next.delete("page")
    setSearchParams(next)
    window.scrollTo(0, 0)
  }

  const pages = data ? Math.max(Math.ceil(data.total / data.pageSize), 1) : 1
  const narrowed = recordId || sponsorId

  return (
    <main className="viewSponsorsPage historyPage">
      <div className="viewSponsorsHeader">
        <div>
          <h1>Change History</h1>
          <p>
            Every change made in this admin panel, newest first, with what it was before.
            Everyone shares one login, so it shows what changed and when, but not who.
          </p>
        </div>
      </div>

      <div className="sponsorFilters">
        <label>
          Show
          <select value={area} onChange={(e) => setFilter("area", e.target.value)}>
            <option value="">All changes</option>
            {Object.entries(AREAS).map(([value, label]) => (
              <option key={value} value={value}>{label}s</option>
            ))}
          </select>
        </label>
        {narrowed && (
          <p className="mutedText">
            Showing one {sponsorId ? "sponsor (with their donations and notes)" : (AREAS[area] ?? "item").toLowerCase()} only.{" "}
            <button className="textButton" onClick={() => setSearchParams(area ? { area } : {})}>Show all</button>
          </p>
        )}
      </div>

      <div className="tierNotice">
        Tier changes can be put back with one click. For anything else, the old values are
        shown here so you can re-enter them. Old photos and videos are deleted when they're
        replaced, so you'd need to upload them again.
      </div>

      {error && <p className="formMessage">{error}</p>}
      {!data && !error && <p className="emptyState">Loading history...</p>}
      {data && data.entries.length === 0 && (
        <p className="emptyState">No changes recorded yet. Changes are recorded from now on.</p>
      )}

      {data && data.entries.map((entry) => (
        <HistoryEntry key={entry.id} entry={entry} onRestored={() => setReload((n) => n + 1)} />
      ))}

      {data && pages > 1 && (
        <div className="historyPager">
          <button className="secondaryButton" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Newer
          </button>
          <span className="mutedText">Page {page} of {pages}</span>
          <button className="secondaryButton" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Older →
          </button>
        </div>
      )}
    </main>
  )
}

export default History
