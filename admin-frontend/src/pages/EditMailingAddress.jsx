import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import apiFetch from "../api_calls/client"
import { setMailingAddressCache } from "../hooks/useMailingAddress"
import { formatDateTime } from "../utils/dates"

const EMPTY = { locationName: "", careOf: "", street: "", city: "", state: "", zip: "" }
const pick = (address) => Object.fromEntries(Object.keys(EMPTY).map((key) => [key, address?.[key] ?? ""]))

// Where sponsors mail checks. It's shown on the website's Become a Sponsor page and
// printed on every invoice, so if the team moves, change it here and both update.
const EditMailingAddress = () => {
  const [saved, setSaved] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    apiFetch("/admin/mailing-address")
      .then((data) => {
        setSaved(data)
        setForm(pick(data))
      })
      // No address yet: start with an empty form
      .catch((err) => { if (!err.message.startsWith("No mailing address")) setError(err.message) })
      .finally(() => setLoading(false))
  }, [])

  const changed = JSON.stringify(form) !== JSON.stringify(pick(saved))

  const update = (key) => (event) => {
    setForm({ ...form, [key]: event.target.value })
    setStatus("")
  }

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    setStatus("")
    try {
      const data = await apiFetch("/mailing-address", { method: "PATCH", body: form })
      setSaved(data)
      setForm(pick(data))
      setMailingAddressCache(data)
      setStatus("Saved! The website and new invoice PDFs now use this address.")
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  const field = (key, label, props = {}, hint) => (
    <div className="formGroup">
      <label htmlFor={`address-${key}`}>{label}</label>
      <input id={`address-${key}`} type="text" value={form[key]} onChange={update(key)} {...props} />
      {hint && <p className="fieldHint inline">{hint}</p>}
    </div>
  )

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <div className="addSponsorHeader">
          <h1>Mailing Address</h1>
          <p>
            Where sponsors mail checks. It's shown on the website's Become a Sponsor page and
            printed on every invoice, so if the team moves, change it here.
          </p>
        </div>

        {error && <p className="formMessage">{error}</p>}
        {loading && <p className="mutedText">Loading...</p>}

        {!loading && (
          <form className="sponsorForm" onSubmit={save}>
            {field("locationName", "Location name", { maxLength: 100, placeholder: "e.g. Head mentor's address" },
              "Whose address this is. Shown faded in parentheses under the address on Become a Sponsor, so sponsors know why it's a house. Not printed on invoices.")}

            {field("careOf", "C/O (optional)", { maxLength: 100, placeholder: "A person or building that receives the mail" })}
            {field("street", "Street address", { maxLength: 150, required: true, autoComplete: "street-address" })}
            {field("city", "City", { maxLength: 80, required: true })}
            {field("state", "State", { maxLength: 2, required: true, placeholder: "ID", style: { textTransform: "uppercase" } })}
            {field("zip", "ZIP", { maxLength: 10, required: true, inputMode: "numeric", pattern: "\\d{5}(-\\d{4})?" })}

            {saved?.lines && (
              <div className="formGroup">
                <span className="fieldLabel">Sponsors see</span>
                <p className="fieldHint inline">
                  Rocky Mountain Robotics Coalition Inc<br />
                  {saved.lines.map((line) => <span key={line}>{line}<br /></span>)}
                  {saved.locationName && <em>({saved.locationName})</em>}
                </p>
                {saved.updatedAt && <p className="fieldHint inline">Last changed {formatDateTime(saved.updatedAt)}</p>}
              </div>
            )}

            {status && <p className="formMessage">{status}</p>}

            <div className="formActions">
              <button type="submit" className="submitSponsor" disabled={saving || !changed}>
                {saving ? "Saving..." : "Save"}
              </button>
              <Link to="/history?area=address" className="secondaryButton">History</Link>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}

export default EditMailingAddress
