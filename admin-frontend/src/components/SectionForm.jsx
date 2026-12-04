import { useState } from "react"
import uploadImage from "../utils/uploadImage"
import siteImage from "../utils/siteImage"

const EMPTY_SECTION = { title: "", content: "", image: "", imageAlt: "", isVisible: true }

// Shared form for adding and editing a home page section.
// onSubmit receives { title, content, image, imageAlt, isVisible } and should throw on failure.
const SectionForm = ({ initialValues, onSubmit, submitLabel, submittingLabel, children }) => {
  const start = { ...EMPTY_SECTION, ...initialValues }

  const [title, setTitle] = useState(start.title)
  const [content, setContent] = useState(start.content)
  const [imageAlt, setImageAlt] = useState(start.imageAlt)
  const [isVisible, setIsVisible] = useState(start.isVisible)
  const [existingImage, setExistingImage] = useState(start.image)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleImageChange = (event) => {
    const file = event.target.files[0]
    setImageFile(file ?? null)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  const removeImage = () => {
    setImageFile(null)
    setPreview(null)
    setExistingImage("")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!title.trim()) {
      setMessage("Please add a title")
      return
    }

    setLoading(true)
    setMessage("")

    try {
      let image = existingImage
      if (imageFile) {
        const uploaded = await uploadImage(imageFile)
        image = uploaded.secure_url
      }

      await onSubmit({ title, content, image, imageAlt, isVisible })
    } catch (error) {
      setMessage(error.message || "Something went wrong! Please try again.")
      setLoading(false)
    }
  }

  const shownImage = preview || siteImage(existingImage)

  return (
    <form onSubmit={handleSubmit} className="sponsorForm">
      <div className="formRow">
        <div className="formGroup wide">
          <label htmlFor="section-title">Title</label>
          <input
            id="section-title"
            type="text"
            placeholder="What We Do"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>

        <div className="formGroup">
          <label htmlFor="section-visible">On the website</label>
          <select
            id="section-visible"
            value={isVisible ? "shown" : "hidden"}
            onChange={(event) => setIsVisible(event.target.value === "shown")}
          >
            <option value="shown">Shown</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
      </div>

      <div className="formGroup">
        <label htmlFor="section-content">Text</label>
        <textarea
          id="section-content"
          rows={10}
          placeholder="Write the section text here."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <p className="fieldHint inline">Leave a blank line between paragraphs.</p>
      </div>

      <div className="formGroup">
        <label htmlFor="section-image">Photo (optional)</label>

        <label htmlFor="section-image" className="logoUpload">
          {shownImage ? (
            <>
              <img src={shownImage} alt="Section photo preview" className="photoPreview" />
              <span className="uploadHint">Click to replace</span>
            </>
          ) : (
            <>
              <span className="uploadIcon">↑</span>
              <span className="uploadText">Click to upload photo</span>
              <span className="uploadHint">Without a photo, the text fills the whole width</span>
            </>
          )}
        </label>

        {shownImage && (
          <button type="button" className="textButton" onClick={removeImage}>
            Remove photo
          </button>
        )}

        <input
          id="section-image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          hidden
        />
      </div>

      <div className="formGroup">
        <label htmlFor="section-alt">Photo description (for screen readers)</label>
        <input
          id="section-alt"
          type="text"
          placeholder="e.g. Students working on the robot in the pit"
          value={imageAlt}
          onChange={(event) => setImageAlt(event.target.value)}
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

export default SectionForm
