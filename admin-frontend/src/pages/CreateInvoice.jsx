import { useEffect, useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { getInvoice, getSponsors } from "../api_calls/get"
import { addInvoice } from "../api_calls/post"
import { updateInvoice } from "../api_calls/patch"
import useTiers from "../hooks/useTiers"
import InvoicePreview from "../components/InvoicePreview"
import { downloadInvoicePdf } from "../utils/invoicePdf"
import { addDays } from "../utils/invoices"
import { todayInputValue, toDateInputValue } from "../utils/dates"
import { tierRange } from "../utils/donations"

const DUE_DAYS = 30

const blankForm = () => {
  const today = todayInputValue()
  return {
    sponsorId: "",
    billToName: "",
    contactName: "",
    email: "",
    billingAddress: "",
    poNumber: "",
    tierName: "",
    description: "",
    amount: "",
    issuedAt: today,
    dueAt: addDays(today, DUE_DAYS),
    notes: "",
  }
}

const fromInvoice = (invoice) => ({
  sponsorId: invoice.sponsorId ? String(invoice.sponsorId) : "",
  billToName: invoice.billToName,
  contactName: invoice.contactName,
  email: invoice.email,
  billingAddress: invoice.billingAddress,
  poNumber: invoice.poNumber,
  tierName: invoice.tierName,
  description: invoice.description,
  amount: String(invoice.amount),
  issuedAt: toDateInputValue(invoice.issuedAt),
  dueAt: toDateInputValue(invoice.dueAt),
  notes: invoice.notes,
})

// Sponsorship → Create Invoice (and editing an unpaid invoice at /sponsors/invoices/:id/edit)
const CreateInvoice = () => {
  const { id } = useParams()
  const editing = Boolean(id)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const tiers = [...(useTiers() ?? [])].reverse() // highest first
  const [sponsors, setSponsors] = useState([])
  const [form, setForm] = useState(blankForm)
  const [existing, setExisting] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    getSponsors()
      .then((list) => {
        setSponsors(list)
        // "Create Invoice" from a sponsor's page: start with that sponsor filled in
        const preset = list.find((s) => String(s.id) === searchParams.get("sponsorId"))
        if (preset && !editing) {
          setForm((f) => ({ ...f, sponsorId: String(preset.id), billToName: preset.name, email: preset.email }))
        }
      })
      .catch((err) => setError(err.message))
  }, [searchParams, editing])

  useEffect(() => {
    if (!editing) return
    getInvoice(id)
      .then((invoice) => {
        setExisting(invoice)
        setForm(fromInvoice(invoice))
      })
      .catch((err) => setError(err.message))
  }, [id, editing])

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  const chooseSponsor = (event) => {
    const sponsor = sponsors.find((s) => String(s.id) === event.target.value)
    setForm({
      ...form,
      sponsorId: event.target.value,
      // Fill in the sponsor's details, but don't wipe anything typed for a new business
      billToName: sponsor ? sponsor.name : form.billToName,
      email: sponsor ? sponsor.email : form.email,
    })
  }

  const chooseTier = (event) => {
    const name = event.target.value
    const tier = tiers.find((t) => t.name === name)
    const season = (form.issuedAt || todayInputValue()).slice(0, 4)
    setForm({
      ...form,
      tierName: name,
      amount: tier ? String(tier.minAmount) : form.amount,
      description: tier ? `${tier.name} sponsorship, ${season} season` : form.description,
    })
  }

  const changeIssued = (event) => {
    const issuedAt = event.target.value
    // Keep the due date 30 days out unless someone changed it
    const dueWasDefault = form.dueAt === addDays(form.issuedAt, DUE_DAYS)
    setForm({ ...form, issuedAt, dueAt: dueWasDefault && issuedAt ? addDays(issuedAt, DUE_DAYS) : form.dueAt })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      const body = { ...form, sponsorId: form.sponsorId ? Number(form.sponsorId) : null, amount: Number(form.amount) }
      const saved = editing ? await updateInvoice(id, body) : await addInvoice(body)
      await downloadInvoicePdf(saved)
      navigate(`/sponsors/invoices/${saved.id}`)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  if (editing && existing && existing.status !== "UNPAID") {
    return (
      <main className="viewSponsorsPage">
        <Link to={`/sponsors/invoices/${id}`} className="backLink">← Back to invoice</Link>
        <p className="emptyState">Only unpaid invoices can be edited.</p>
      </main>
    )
  }

  const preview = { ...form, number: existing?.number, amount: Number(form.amount) || 0 }

  return (
    <main className="viewSponsorsPage invoiceEditorPage">
      <Link to={editing ? `/sponsors/invoices/${id}` : "/sponsors/invoices"} className="backLink">
        ← {editing ? "Back to invoice" : "All invoices"}
      </Link>

      <div className="viewSponsorsHeader">
        <div>
          <h1>{editing ? `Edit ${existing?.number ?? "Invoice"}` : "Create Invoice"}</h1>
          <p>
            Fill in the details and the preview updates as you type. Saving gives it the next invoice
            number and downloads the PDF, ready to email.
          </p>
        </div>
      </div>

      <div className="invoiceEditor">
        <form className="addSponsorCard sponsorForm" onSubmit={handleSubmit}>
          <div className="formGroup">
            <label htmlFor="inv-sponsor">Sponsor</label>
            <select id="inv-sponsor" value={form.sponsorId} onChange={chooseSponsor}>
              <option value="">New business (not a sponsor yet)</option>
              {sponsors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <p className="fieldHint inline">
              {form.sponsorId
                ? "When it's paid, the donation is added to this sponsor."
                : "When it's paid, a new sponsor is created from the details below."}
            </p>
          </div>

          <div className="formRow">
            <div className="formGroup">
              <label htmlFor="inv-bill">Bill to (business)</label>
              <input id="inv-bill" type="text" maxLength={120} value={form.billToName} onChange={set("billToName")} required />
            </div>
            <div className="formGroup">
              <label htmlFor="inv-contact">Contact name</label>
              <input id="inv-contact" type="text" maxLength={120} placeholder="Optional" value={form.contactName} onChange={set("contactName")} />
            </div>
          </div>

          <div className="formRow">
            <div className="formGroup">
              <label htmlFor="inv-email">Email</label>
              <input id="inv-email" type="email" maxLength={200} placeholder="Where the invoice goes" value={form.email} onChange={set("email")} />
            </div>
            <div className="formGroup">
              <label htmlFor="inv-po">PO number</label>
              <input id="inv-po" type="text" maxLength={60} placeholder="Optional" value={form.poNumber} onChange={set("poNumber")} />
            </div>
          </div>

          <div className="formGroup">
            <label htmlFor="inv-address">Billing address</label>
            <textarea id="inv-address" rows={3} maxLength={500} placeholder={"Street\nCity, State ZIP"} value={form.billingAddress} onChange={set("billingAddress")} />
          </div>

          <div className="formRow">
            <div className="formGroup">
              <label htmlFor="inv-tier">Sponsorship level</label>
              <select id="inv-tier" value={form.tierName} onChange={chooseTier}>
                <option value="">Custom / other</option>
                {tiers.map((t) => <option key={t.id} value={t.name}>{t.name} ({tierRange(t)})</option>)}
              </select>
            </div>
            <div className="formGroup">
              <label htmlFor="inv-amount">Amount ($)</label>
              <input id="inv-amount" type="number" min="1" step="1" value={form.amount} onChange={set("amount")} required />
            </div>
          </div>

          <div className="formGroup">
            <label htmlFor="inv-desc">Description (the line on the invoice)</label>
            <input id="inv-desc" type="text" maxLength={200} placeholder="e.g. Knight sponsorship, 2026 season" value={form.description} onChange={set("description")} required />
          </div>

          <div className="formRow">
            <div className="formGroup">
              <label htmlFor="inv-date">Invoice date</label>
              <input id="inv-date" type="date" value={form.issuedAt} onChange={changeIssued} required />
            </div>
            <div className="formGroup">
              <label htmlFor="inv-due">Due date</label>
              <input id="inv-due" type="date" min={form.issuedAt} value={form.dueAt} onChange={set("dueAt")} required />
            </div>
          </div>

          <div className="formGroup">
            <label htmlFor="inv-notes">Notes (printed on the invoice)</label>
            <textarea id="inv-notes" rows={3} maxLength={1000} placeholder="Optional, e.g. a thank-you or what the sponsorship includes" value={form.notes} onChange={set("notes")} />
          </div>

          {error && <p className="formMessage">{error}</p>}

          <button type="submit" className="submitSponsor" disabled={saving}>
            {saving ? "Saving..." : editing ? "Save Changes & Download PDF" : "Save & Download PDF"}
          </button>
        </form>

        <div className="invoicePreviewColumn">
          <span className="mutedText small">Preview</span>
          <InvoicePreview invoice={preview} />
        </div>
      </div>
    </main>
  )
}

export default CreateInvoice
