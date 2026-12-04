import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { getSponsors } from "../api_calls/get"
import useTiers from "../hooks/useTiers"
import { formatDate, toDateInputValue } from "../utils/dates"
import { RANGES, money, typeLabel, inRange, sumDonations } from "../utils/donations"

// Matches backend/lib/tiers.js
const NO_TIER = "No tier"

const SORTS = {
  newest: "Most recent donation",
  oldest: "Oldest donation",
  amountDesc: "Total: high to low",
  amountAsc: "Total: low to high",
  nameAsc: "Name: A to Z",
  nameDesc: "Name: Z to A",
}

const DEFAULTS = { range: "12m", sort: "newest", type: "all", tier: "all", q: "" }

const lastDate = (row) => (row.donations[0] ? new Date(row.donations[0].donatedAt) : new Date(0))

const compare = {
  newest: (a, b) => lastDate(b) - lastDate(a),
  oldest: (a, b) => lastDate(a) - lastDate(b),
  amountDesc: (a, b) => b.total - a.total,
  amountAsc: (a, b) => a.total - b.total,
  nameAsc: (a, b) => a.name.localeCompare(b.name),
  nameDesc: (a, b) => b.name.localeCompare(a.name),
}

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`

// One CSV row per donation, so it can be used for thank-you letters and tax records
const downloadCsv = (rows, rangeLabel) => {
  const header = ["Sponsor", "Email", "Donation Date", "Amount", "Type", "Details", "Current Tier", "Website"]
  const lines = rows.flatMap((row) =>
    row.donations.map((d) => [
      row.name,
      row.email,
      toDateInputValue(d.donatedAt),
      d.amount,
      typeLabel(d.type),
      d.description,
      row.tier,
      row.websiteUrl,
    ])
  )

  const csv = [header, ...lines].map((line) => line.map(csvCell).join(",")).join("\n")
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))

  const link = document.createElement("a")
  link.href = url
  link.download = `donations-${rangeLabel.toLowerCase().replace(/\s+/g, "-")}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

const ViewSponsors = () => {
  const [sponsors, setSponsors] = useState(null)
  const [error, setError] = useState("")
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  // Highest tier first, for the tier filter
  const tiers = [...(useTiers() ?? [])].reverse()

  // Filters live in the URL so they survive going to a sponsor page and back
  const filters = { ...DEFAULTS, ...Object.fromEntries(searchParams) }

  const setFilter = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value === DEFAULTS[key]) next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    getSponsors()
      .then(setSponsors)
      .catch((err) => setError(err.message))
  }, [])

  // Each row is a sponsor with only the donations that match the time range and type
  const rows = useMemo(() => {
    if (!sponsors) return []

    const query = filters.q.trim().toLowerCase()
    const showEmpty = filters.range === "all" && filters.type === "all"

    return sponsors
      .map((sponsor) => {
        const donations = inRange(sponsor.donations, filters.range)
          .filter((d) => filters.type === "all" || d.type === filters.type)
        return {
          ...sponsor,
          donations,
          total: sumDonations(donations),
          // Worked out by the backend (only one sponsor can be Title Sponsor)
          tier: sponsor.currentTier,
        }
      })
      .filter((row) => {
        if (!row.donations.length && !showEmpty) return false
        if (filters.tier !== "all" && row.tier !== filters.tier) return false
        if (query && !`${row.name} ${row.email}`.toLowerCase().includes(query)) return false
        return true
      })
      .sort(compare[filters.sort] ?? compare.newest)
  }, [sponsors, filters.range, filters.type, filters.tier, filters.q, filters.sort])

  const totals = useMemo(() => {
    const all = rows.flatMap((row) => row.donations)
    return {
      all: sumDonations(all),
      cash: sumDonations(all.filter((d) => d.type === "CASH")),
      service: sumDonations(all.filter((d) => d.type === "SERVICE")),
      count: all.length,
    }
  }, [rows])

  const filtersChanged = Object.keys(DEFAULTS).some((key) => filters[key] !== DEFAULTS[key])
  const rangeLabel = RANGES[filters.range] ?? RANGES.all

  return (
    <main className="viewSponsorsPage">
      <div className="viewSponsorsHeader">
        <div>
          <h1>Sponsors</h1>
          <p>{rangeLabel}</p>
        </div>

        <div className="headerActions">
          <button
            className="secondaryButton"
            onClick={() => downloadCsv(rows, rangeLabel)}
            disabled={!totals.count}
          >
            Export CSV
          </button>
          <Link to="/sponsors/add" className="primaryButton">+ Add Sponsor</Link>
        </div>
      </div>

      <div className="sponsorStats">
        <div className="statCard">
          <span>Sponsors</span>
          <strong>{rows.length}</strong>
        </div>
        <div className="statCard">
          <span>Donations</span>
          <strong>{totals.count}</strong>
        </div>
        <div className="statCard">
          <span>Total donated</span>
          <strong>{money(totals.all)}</strong>
        </div>
        <div className="statCard">
          <span>Cash</span>
          <strong>{money(totals.cash)}</strong>
        </div>
        <div className="statCard">
          <span>Service</span>
          <strong>{money(totals.service)}</strong>
        </div>
      </div>

      <div className="sponsorFilters">
        <label>
          Time range
          <select value={filters.range} onChange={(e) => setFilter("range", e.target.value)}>
            {Object.entries(RANGES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <label>
          Sort by
          <select value={filters.sort} onChange={(e) => setFilter("sort", e.target.value)}>
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <label>
          Type
          <select value={filters.type} onChange={(e) => setFilter("type", e.target.value)}>
            <option value="all">Cash & Service</option>
            <option value="CASH">Cash</option>
            <option value="SERVICE">Service</option>
          </select>
        </label>

        <label>
          Current tier
          <select value={filters.tier} onChange={(e) => setFilter("tier", e.target.value)}>
            <option value="all">All tiers</option>
            {tiers.map((tier) => (
              <option key={tier.id} value={tier.name}>{tier.name}</option>
            ))}
            <option value={NO_TIER}>
              {NO_TIER}{tiers.length > 0 && ` (under ${money(tiers.at(-1).minAmount)})`}
            </option>
          </select>
        </label>

        <label className="searchFilter">
          Search
          <input
            type="search"
            placeholder="Name or email"
            value={filters.q}
            onChange={(e) => setFilter("q", e.target.value)}
          />
        </label>

        {filtersChanged && (
          <button
            className="textButton"
            onClick={() => setSearchParams({}, { replace: true })}
          >
            Reset filters
          </button>
        )}
      </div>

      {error && <p className="formMessage">{error}</p>}

      {!sponsors && !error && <p className="emptyState">Loading sponsors...</p>}

      {sponsors && rows.length === 0 && (
        <p className="emptyState">No sponsors match these filters.</p>
      )}

      {rows.length > 0 && (
        <div className="tableWrapper">
          <table className="sponsorTable clickableRows">
            <thead>
              <tr>
                <th>Sponsor</th>
                <th>Email</th>
                <th className="numberCell">Total</th>
                <th className="numberCell">Donations</th>
                <th>Current tier</th>
                <th>Last donation</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} onClick={() => navigate(`/sponsors/${row.id}`)}>
                  <td>
                    <div className="sponsorCell">
                      <div className="sponsorThumb">
                        {row.logo
                          ? <img src={row.logo} alt="" />
                          : <span>{row.name.charAt(0).toUpperCase()}</span>}
                      </div>
                      <div>
                        <div className="sponsorName">{row.name}</div>
                        {row._count.notes > 0 && (
                          <span className="mutedText small">
                            {row._count.notes} note{row._count.notes === 1 ? "" : "s"}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <a
                      href={`mailto:${row.email}`}
                      className="sponsorSite"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {row.email}
                    </a>
                  </td>
                  <td className="numberCell">{money(row.total)}</td>
                  <td className="numberCell">{row.donations.length}</td>
                  <td>{row.tier}</td>
                  <td>{row.donations[0] ? formatDate(row.donations[0].donatedAt) : "—"}</td>
                  <td>
                    <Link
                      to={`/sponsors/${row.id}`}
                      className="editLink"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

export default ViewSponsors
