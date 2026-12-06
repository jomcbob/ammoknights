import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { getInvoice } from "../api_calls/get"
import { markInvoicePaid, markInvoiceUnpaid, voidInvoice } from "../api_calls/post"
import InvoicePreview from "../components/InvoicePreview"
import { downloadInvoicePdf } from "../utils/invoicePdf"
import { invoiceStatus } from "../utils/invoices"
import { formatDate, todayInputValue } from "../utils/dates"
import { money } from "../utils/donations"
import { ORG } from "../utils/org"
import useMailingAddress from "../hooks/useMailingAddress"

// One invoice: download it, email it, and record the payment when it arrives
const InvoiceDetail = () => {
  const { id } = useParams()
  const [invoice, setInvoice] = useState(null)
  const orgAddress = useMailingAddress()
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)
  const [paying, setPaying] = useState(false)
  const [paidAt, setPaidAt] = useState(todayInputValue())
  const [type, setType] = useState("CASH")

  useEffect(() => {
    getInvoice(id)
      .then(setInvoice)
      .catch((err) => setError(err.message))
  }, [id])

  const run = async (action, message) => {
    setBusy(true)
    setError("")
    setNotice("")
    try {
      const updated = await action()
      setInvoice(updated)
      setNotice(typeof message === "function" ? message(updated) : message)
      setPaying(false)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  if (!invoice) {
    return (
      <main className="viewSponsorsPage">
        <Link to="/sponsors/invoices" className="backLink">← All invoices</Link>
        {error ? <p className="formMessage">{error}</p> : <p className="emptyState">Loading invoice...</p>}
      </main>
    )
  }

  const status = invoiceStatus(invoice)
  const mailSubject = encodeURIComponent(`Invoice ${invoice.number} from the ${ORG.teamName}`)
  const mailBody = encodeURIComponent(
    `Hi${invoice.contactName ? ` ${invoice.contactName}` : ""},\n\n` +
    `Thank you for supporting the ${ORG.teamName}! Attached is invoice ${invoice.number} for ${money(invoice.amount)}, due ${formatDate(invoice.dueAt)}.\n\n` +
    `Checks can be made payable to ${ORG.legalName} and mailed to ${[ORG.legalName, ...(orgAddress?.lines ?? [])].join(", ")}.\n\n` +
    `Thank you,\nThe Ammoknights`
  )

  return (
    <main className="viewSponsorsPage">
      <Link to="/sponsors/invoices" className="backLink">← All invoices</Link>

      <section className="sponsorProfile">
        <div className="profileInfo">
          <h1>{invoice.number}</h1>
          <span>{invoice.billToName} · {money(invoice.amount)}</span>
          <span className="mutedText">
            Issued {formatDate(invoice.issuedAt)} · Due {formatDate(invoice.dueAt)}
            {invoice.paidAt && ` · Paid ${formatDate(invoice.paidAt)}`}
          </span>
          <span><span className={`invoiceBadge ${status.key}`}>{status.label}</span></span>
        </div>

        <div className="headerActions">
          <button className="primaryButton" onClick={() => downloadInvoicePdf(invoice).catch((err) => setError(`Could not make the PDF: ${err.message}`))}>Download PDF</button>
          {invoice.email && (
            <a className="secondaryButton" href={`mailto:${invoice.email}?subject=${mailSubject}&body=${mailBody}`}>
              Email…
            </a>
          )}
          {invoice.status === "UNPAID" && (
            <>
              <Link to={`/sponsors/invoices/${invoice.id}/edit`} className="secondaryButton">Edit</Link>
              <button className="secondaryButton" onClick={() => setPaying(true)} disabled={busy}>Mark paid</button>
              <button
                className="dangerButton"
                disabled={busy}
                onClick={() => {
                  if (window.confirm(`Void ${invoice.number}? It stays in the list as cancelled and its number won't be reused.`)) {
                    run(() => voidInvoice(invoice.id), `${invoice.number} is void.`)
                  }
                }}
              >
                Void
              </button>
            </>
          )}
          {invoice.status === "PAID" && (
            <button
              className="secondaryButton"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Undo the payment on ${invoice.number}? This removes the ${money(invoice.amount)} donation it recorded.`)) {
                  run(() => markInvoiceUnpaid(invoice.id), "Payment undone and the donation removed.")
                }
              }}
            >
              Undo payment
            </button>
          )}
        </div>
      </section>

      {paying && (
        <form
          className="detailCard invoicePayForm"
          onSubmit={(event) => {
            event.preventDefault()
            run(
              () => markInvoicePaid(invoice.id, paidAt, type),
              (updated) => updated.createdSponsor
                ? `Paid! ${updated.billToName} was added as a new sponsor with this donation. Add their logo on their sponsor page.`
                : "Paid! The donation was added to the sponsor's record.",
            )
          }}
        >
          <div className="detailCardHeader"><h2>Record the payment</h2></div>
          <p className="mutedText">
            This marks {invoice.number} paid and adds a {money(invoice.amount)} donation
            {invoice.sponsor ? ` to ${invoice.sponsor.name}` : `, creating ${invoice.billToName} as a new sponsor`}.
            Their tier on the website updates straight away.
          </p>
          <div className="formRow">
            <div className="formGroup">
              <label htmlFor="paid-at">Date received</label>
              <input id="paid-at" type="date" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} required />
            </div>
            <div className="formGroup">
              <label htmlFor="paid-type">Type</label>
              <select id="paid-type" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="CASH">Cash (check, card, transfer)</option>
                <option value="SERVICE">Service / in-kind</option>
              </select>
            </div>
          </div>
          <div className="formActions">
            <button type="submit" className="primaryButton" disabled={busy}>{busy ? "Saving..." : "Mark paid"}</button>
            <button type="button" className="secondaryButton" onClick={() => setPaying(false)}>Cancel</button>
          </div>
        </form>
      )}

      {notice && <p className="invoiceNotice" role="status">{notice}</p>}
      {error && <p className="formMessage">{error}</p>}

      <div className="invoiceDetailLinks">
        {invoice.sponsor && <Link to={`/sponsors/${invoice.sponsor.id}`}>Open sponsor: {invoice.sponsor.name} →</Link>}
        <Link to={`/history?area=invoice&recordId=${invoice.id}`}>History →</Link>
      </div>

      <div className="invoicePreviewColumn wide">
        <InvoicePreview invoice={invoice} />
      </div>
    </main>
  )
}

export default InvoiceDetail
