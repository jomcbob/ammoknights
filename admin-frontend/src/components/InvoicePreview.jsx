import { ORG } from "../utils/org"
import { formatDate } from "../utils/dates"
import { money } from "../utils/donations"
import useMailingAddress from "../hooks/useMailingAddress"

// An on-screen copy of the invoice PDF (same layout as utils/invoicePdf.js)
const InvoicePreview = ({ invoice }) => {
  const addressLines = (invoice.billingAddress || "").split("\n").filter(Boolean)
  const day = (value) => (value ? formatDate(value) : "—")
  const orgAddress = useMailingAddress()?.lines ?? []

  return (
    <div className="invoicePaper" aria-label="Invoice preview">
      <header className="invoicePaperHeader">
        <div className="invoiceFrom">
          <img src="/logo-invoice.png" alt="" />
          <div>
            <strong>{ORG.legalName}</strong>
            <span>{ORG.teamName}</span>
            {orgAddress.map((line) => <span key={line}>{line}</span>)}
            <span>{ORG.email}</span>
          </div>
        </div>

        <div className="invoiceMeta">
          <h2>INVOICE</h2>
          <dl>
            <div><dt>Invoice #</dt><dd>{invoice.number || "On save"}</dd></div>
            <div><dt>Date</dt><dd>{day(invoice.issuedAt)}</dd></div>
            <div><dt>Due</dt><dd>{day(invoice.dueAt)}</dd></div>
            {invoice.poNumber && <div><dt>PO #</dt><dd>{invoice.poNumber}</dd></div>}
          </dl>
        </div>
      </header>

      <section className="invoiceBillTo">
        <span className="invoiceLabel">Bill to</span>
        <strong>{invoice.billToName || "Business name"}</strong>
        {invoice.contactName && <span>Attn: {invoice.contactName}</span>}
        {addressLines.map((line, i) => <span key={i}>{line}</span>)}
        {invoice.email && <span className="invoiceMuted">{invoice.email}</span>}
      </section>

      <table className="invoiceItems">
        <thead>
          <tr><th>Description</th><th>Amount</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>{invoice.description || "Description"}</td>
            <td>{money(Number(invoice.amount) || 0)}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr><td>Total due</td><td>{money(Number(invoice.amount) || 0)}</td></tr>
        </tfoot>
      </table>

      {invoice.status === "PAID" && (
        <p className="invoiceStamp paid">PAID{invoice.paidAt ? ` on ${formatDate(invoice.paidAt)}` : ""}. Thank you!</p>
      )}
      {invoice.status === "VOID" && <p className="invoiceStamp void">VOID: this invoice has been cancelled.</p>}

      <section className="invoiceHowToPay">
        <span className="invoiceLabel">How to pay</span>
        <p>Please make checks payable to {ORG.legalName} and mail to:</p>
        <p><strong>{[ORG.legalName, ...orgAddress].join(", ")}</strong></p>
        <p className="invoiceMuted">
          Please write {invoice.number || "the invoice number"} in the memo line. Questions? Email {ORG.email}.
        </p>
      </section>

      {invoice.notes && (
        <section className="invoiceNotes">
          <span className="invoiceLabel">Notes</span>
          <p>{invoice.notes}</p>
        </section>
      )}

      <footer className="invoiceFooter">
        <p>
          {ORG.legalName} is a 501(c)(3) nonprofit organization (EIN {ORG.ein}). Your contribution is
          tax deductible to the extent allowed by law. Please keep this invoice and your payment
          record for your tax records.
        </p>
        <strong>Thank you for supporting the {ORG.teamName}! · {ORG.website}</strong>
      </footer>
    </div>
  )
}

export default InvoicePreview
