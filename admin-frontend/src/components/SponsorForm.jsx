import { useState } from "react"
import uploadImage from "../utils/uploadImage"
import { todayInputValue } from "../utils/dates"
import DonationFields from "./DonationFields"

const EMPTY_SPONSOR = { name: "", email: "", websiteUrl: "", logo: "" }

// Shared form for adding and editing a sponsor's info.
// With withDonation, it also asks for the sponsor's first donation (used when adding a sponsor).
// onSubmit receives { name, email, logo, websiteUrl, donation? } and should throw on failure.
const SponsorForm = ({ initialValues, withDonation = false, onSubmit, submitLabel, submittingLabel, children }) => {
  const start = { ...EMPTY_SPONSOR, ...initialValues }

  const [name, setName] = useState(start.name)
  const [email, setEmail] = useState(start.email)
  const [websiteUrl, setWebsiteUrl] = useState(start.websiteUrl)
  const [existingLogo, setExistingLogo] = useState(start.logo)
  const [donation, setDonation] = useState({
    amount: "",
    type: "CASH",
    donatedAt: todayInputValue(),
    description: "",
  })
  const [logoFile, setLogoFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleLogoChange = (event) => {
    const file = event.target.files[0]

    if (!file) {
      setLogoFile(null)
      setPreview(null)
      return
    }

    setLogoFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const removeLogo = () => {
    setLogoFile(null)
    setPreview(null)
    setExistingLogo("")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!name || !email || (withDonation && donation.amount === "")) {
      setMessage(withDonation
        ? "Please fill out name, email, and donation amount"
        : "Please fill out name and email")
      return
    }

    setLoading(true)
    setMessage("")

    try {
      let logo = existingLogo
      if (logoFile) {
        const uploaded = await uploadImage(logoFile)
        logo = uploaded.secure_url
      }

      await onSubmit({
        name,
        email,
        logo,
        websiteUrl,
        ...(withDonation && { donation: { ...donation, amount: Number(donation.amount) } }),
      })
    } catch (error) {
      setMessage(error.message || "Something went wrong! Please try again.")
      setLoading(false)
    }
  }

  const shownLogo = preview || existingLogo

  return (
    <form onSubmit={handleSubmit} className="sponsorForm">

      <div className="formGroup">
        <label htmlFor="name">Sponsor Name</label>
        <input
          id="name"
          type="text"
          placeholder="Boeing"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </div>

      <div className="formGroup">
        <label htmlFor="email">Sponsor Email</label>
        <input
          id="email"
          type="email"
          placeholder="contact@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="formGroup">
        <label htmlFor="websiteUrl">Sponsor Website Url (optional)</label>
        <input
          id="websiteUrl"
          type="url"
          placeholder="https://example.com"
          value={websiteUrl}
          onChange={(event) => setWebsiteUrl(event.target.value)}
        />
      </div>

      {withDonation && (
        <fieldset className="formSection">
          <legend>First Donation</legend>
          <DonationFields
            values={donation}
            onChange={(field, value) => setDonation((prev) => ({ ...prev, [field]: value }))}
          />
        </fieldset>
      )}

      <div className="formGroup">
        <label htmlFor="logo">
          Sponsor Logo (if this is not included the name will be used instead)
        </label>

        <label htmlFor="logo" className="logoUpload">
          {shownLogo ? (
            <>
              <img src={shownLogo} alt="Sponsor logo preview" className="logoPreview" />
              <span className="uploadHint">Click to replace</span>
            </>
          ) : (
            <>
              <span className="uploadIcon">↑</span>
              <span className="uploadText">Click to upload logo</span>
              <span className="uploadHint">Image file</span>
            </>
          )}
        </label>

        {shownLogo && (
          <button type="button" className="textButton" onClick={removeLogo}>
            Remove logo
          </button>
        )}

        <input
          id="logo"
          type="file"
          accept="image/*"
          onChange={handleLogoChange}
          hidden
        />
      </div>

      {message && <p className="formMessage">{message}</p>}

      <button type="submit" className="submitSponsor" disabled={loading}>
        {loading ? submittingLabel : submitLabel}
      </button>

      {children}
    </form>
  )
}

export default SponsorForm
