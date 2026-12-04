import { useState } from "react"
import uploadImage from "../utils/uploadImage"

const THIS_YEAR = new Date().getFullYear()
const FIRST_YEAR = 2005 // the team was founded in 2005

const yearsLabel = (startYear) => {
  const years = Math.max(THIS_YEAR - startYear, 0)
  if (years === 0) return "First year"
  return `${years} ${years === 1 ? "year" : "years"}`
}

const EMPTY_MENTOR = { name: "", bio: "", startYear: THIS_YEAR, isCurrent: true, photo: "" }

// Shared form for adding and editing a mentor.
// onSubmit receives { name, bio, startYear, isCurrent, photo } and should throw on failure.
const MentorForm = ({ initialValues, onSubmit, submitLabel, submittingLabel, children }) => {
  const start = { ...EMPTY_MENTOR, ...initialValues }

  const [name, setName] = useState(start.name)
  const [bio, setBio] = useState(start.bio)
  const [startYear, setStartYear] = useState(String(start.startYear))
  const [isCurrent, setIsCurrent] = useState(start.isCurrent)
  const [existingPhoto, setExistingPhoto] = useState(start.photo)
  const [photoFile, setPhotoFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handlePhotoChange = (event) => {
    const file = event.target.files[0]
    setPhotoFile(file ?? null)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  const removePhoto = () => {
    setPhotoFile(null)
    setPreview(null)
    setExistingPhoto("")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!name.trim() || !bio.trim() || startYear === "") {
      setMessage("Please fill out name, start year, and bio")
      return
    }

    setLoading(true)
    setMessage("")

    try {
      let photo = existingPhoto
      if (photoFile) {
        const uploaded = await uploadImage(photoFile)
        photo = uploaded.secure_url
      }

      await onSubmit({
        name,
        bio,
        startYear: Number(startYear),
        isCurrent,
        photo,
      })
    } catch (error) {
      setMessage(error.message || "Something went wrong! Please try again.")
      setLoading(false)
    }
  }

  const shownPhoto = preview || existingPhoto

  return (
    <form onSubmit={handleSubmit} className="sponsorForm">
      <div className="formRow">
        <div className="formGroup">
          <label htmlFor="mentor-name">Name</label>
          <input
            id="mentor-name"
            type="text"
            placeholder="First name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div className="formGroup">
          <label htmlFor="mentor-start-year">Year they started</label>
          <select
            id="mentor-start-year"
            value={startYear}
            onChange={(event) => setStartYear(event.target.value)}
          >
            {Array.from({ length: THIS_YEAR - FIRST_YEAR + 1 }, (_, i) => THIS_YEAR - i).map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        <div className="formGroup">
          <label htmlFor="mentor-status">Status</label>
          <select
            id="mentor-status"
            value={isCurrent ? "current" : "past"}
            onChange={(event) => setIsCurrent(event.target.value === "current")}
          >
            <option value="current">Current mentor</option>
            <option value="past">Past mentor</option>
          </select>
        </div>
      </div>

      <p className="fieldHint">
        {yearsLabel(Number(startYear))} with the team. Only current mentors are shown on the website.
      </p>

      <div className="formGroup">
        <label htmlFor="mentor-bio">Bio</label>
        <textarea
          id="mentor-bio"
          rows={6}
          placeholder="How they got involved, what they enjoy about mentoring, hobbies..."
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          required
        />
      </div>

      <div className="formGroup">
        <label htmlFor="mentor-photo">
          Photo (optional, the team photo is used if this is empty)
        </label>

        <label htmlFor="mentor-photo" className="logoUpload">
          {shownPhoto ? (
            <>
              <img src={shownPhoto} alt="Mentor photo preview" className="photoPreview" />
              <span className="uploadHint">Click to replace</span>
            </>
          ) : (
            <>
              <span className="uploadIcon">↑</span>
              <span className="uploadText">Click to upload photo</span>
              <span className="uploadHint">Image file</span>
            </>
          )}
        </label>

        {shownPhoto && (
          <button type="button" className="textButton" onClick={removePhoto}>
            Remove photo
          </button>
        )}

        <input
          id="mentor-photo"
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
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

export default MentorForm
