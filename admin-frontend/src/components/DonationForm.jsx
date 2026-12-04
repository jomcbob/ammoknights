import { useState } from "react"
import DonationFields from "./DonationFields"
import { todayInputValue, toDateInputValue } from "../utils/dates"

// Add or edit a single donation. onSubmit receives the fields and should throw on failure.
const DonationForm = ({ donation, onSubmit, onCancel, submitLabel = "Save Donation", idPrefix }) => {
  const [values, setValues] = useState({
    amount: donation ? String(donation.amount) : "",
    type: donation?.type ?? "CASH",
    donatedAt: donation ? toDateInputValue(donation.donatedAt) : todayInputValue(),
    description: donation?.description ?? "",
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage("")

    try {
      await onSubmit({ ...values, amount: Number(values.amount) })
    } catch (error) {
      setMessage(error.message)
      setSaving(false)
    }
  }

  return (
    <form className="sponsorForm donationForm" onSubmit={handleSubmit}>
      <DonationFields
        values={values}
        onChange={(field, value) => setValues((prev) => ({ ...prev, [field]: value }))}
        idPrefix={idPrefix}
      />

      {message && <p className="formMessage">{message}</p>}

      <div className="formActions">
        <button type="submit" className="primaryButton" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="secondaryButton" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default DonationForm
