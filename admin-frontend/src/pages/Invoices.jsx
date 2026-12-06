import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { getInvoices } from "../api_calls/get"
import { formatDate } from "../utils/dates"
import { money } from "../utils/donations"
import { invoiceStatus } from "../utils/invoices"

const FILTERS = { open: "Unpaid", paid: "Paid", void: "Void", all: "All" }

const matches = (filter, invoice) => {
  if (filter === "all") return true
  if (filter === "open") return invoice.status === "UNPAID"
  return invoice.status === filter.toUpperCase()
}

// Sponsorship → Invoices: every invoice, with what's still owed
const Invoices = () => {
  const [invoices, setInvoices] = useState(null)
  const [filter, setFilter] = useState("open")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    getInvoices()
      .then(setInvoices)
      .catch((err) => setError(err.message))
  }, [])

  const summary = useMemo(() => {
    const list = invoices ?? []
    const open = list.filter((i) => i.status === "UNPAID")
    const overdue = open.filter((i) => invoiceStatus(i).key === "overdue")
    return {
      counts: Object.fromEntries(Object.keys(FILTERS).map((key) => [key, list.filter((i) => matches(key, i)).length])),
      owed: open.reduce((sum, i) => sum + i.amount, 0),
      overdue: overdue.length,
      paidThisYear: list
        .filter((i) => i.status === "PAID" && i.paidAt?.slice(0, 4) === String(new Date().getFullYear()))
        .reduce((sum, i) => sum + i.amount, 0),
    }
  }, [invoices])

  const shown = (invoices ?? []).filter((i) => matches(filter, i))

  return (
    <main className="viewSponsorsPage">
      <div className="viewSponsorsHeader">
        <div>
          <h1>Invoices</h1>
          <p>Invoices you've made for sponsors. Mark one paid when the payment arrives to record the donation.</p>
        </div>
        <div className="headerActions">
          <Link to="/sponsors/invoices/new" className="primaryButton">+ Create Invoice</Link>
        </div>
      </div>

      <div className="sponsorStats">
        <div className="statCard"><span>Still owed</span><strong>{money(summary.owed)}</strong></div>
        <div className="statCard"><span>Unpaid invoices</span><strong>{summary.counts.open ?? 0}</strong></div>
        <div className="statCard"><span>Overdue</span><strong>{summary.overdue}</strong></div>
        <div className="statCard"><span>Paid this year</span><strong>{money(summary.paidThisYear)}</strong></div>
      </div>

      <div className="segmented" role="tablist">
        {Object.entries(FILTERS).map(([value, label]) => (
          <button
            key={value}
            role="tab"
            aria-selected={filter === value}
            className={filter === value ? "active" : ""}
            onClick={() => setFilter(value)}
          >
            {label} <span className="count">{summary.counts[value] ?? 0}</span>
          </button>
        ))}
      </div>

      {error && <p className="formMessage">{error}</p>}
      {!invoices && !error && <p className="emptyState">Loading invoices...</p>}
      {invoices && shown.length === 0 && (
        <p className="emptyState">
          {invoices.length === 0
            ? <>No invoices yet. <Link to="/sponsors/invoices/new">Create the first one</Link>.</>
            : `No ${FILTERS[filter].toLowerCase()} invoices.`}
        </p>
      )}

      {shown.length > 0 && (
        <div className="tableWrapper">
          <table className="sponsorTable clickableRows">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Bill to</th>
                <th className="numberCell">Amount</th>
                <th>Date</th>
                <th>Due</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((invoice) => {
                const status = invoiceStatus(invoice)
                return (
                  <tr key={invoice.id} onClick={() => navigate(`/sponsors/invoices/${invoice.id}`)}>
                    <td><strong>{invoice.number}</strong></td>
                    <td>{invoice.billToName}</td>
                    <td className="numberCell">{money(invoice.amount)}</td>
                    <td>{formatDate(invoice.issuedAt)}</td>
                    <td>{formatDate(invoice.dueAt)}</td>
                    <td><span className={`invoiceBadge ${status.key}`}>{status.label}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

export default Invoices
