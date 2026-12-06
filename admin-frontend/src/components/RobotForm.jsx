import { useState } from "react"
import uploadImage, { uploadVideo } from "../utils/uploadImage"

const NEXT_YEAR = new Date().getFullYear() + 1
const FIRST_YEAR = 2005 // the team was founded in 2005

const EMPTY_ROBOT = {
  name: "",
  year: new Date().getFullYear(),
  game: "",
  summary: "",
  description: "",
  coverImage: "",
  coverImageAlt: "",
  photos: [],
  cadLinks: [],
  viewerUrl: "",
  gameVideoUrl: "",
  robotVideoUrl: "",
  highlights: [],
  isVisible: true,
}

let nextKey = 1
const withKey = (item) => ({ ...item, key: nextKey++ })

// Shared form for adding and editing a robot.
// onSubmit receives the robot fields (with uploaded photo links) and should throw on failure.
const RobotForm = ({ initialValues, onSubmit, submitLabel, submittingLabel, children }) => {
  const start = { ...EMPTY_ROBOT, ...initialValues }

  const [fields, setFields] = useState({
    name: start.name,
    year: String(start.year),
    game: start.game,
    summary: start.summary,
    description: start.description,
    coverImageAlt: start.coverImageAlt,
    viewerUrl: start.viewerUrl,
    gameVideoUrl: start.gameVideoUrl,
    robotVideoUrl: start.robotVideoUrl,
    highlights: start.highlights.join("\n"),
    isVisible: start.isVisible,
  })
  // Cover: the saved link, or a new file to upload on save
  const [cover, setCover] = useState({ url: start.coverImage, file: null, preview: null })
  // Gallery: each item is { key, type: "image" | "video", url?, file?, preview?, alt }
  const [photos, setPhotos] = useState(() => start.photos.map((p) => withKey({ type: "image", ...p })))
  const [cadLinks, setCadLinks] = useState(() => start.cadLinks.map(withKey))
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const set = (key) => (event) => setFields({ ...fields, [key]: event.target.value })

  const chooseCover = (event) => {
    const file = event.target.files[0]
    if (file) setCover({ url: cover.url, file, preview: URL.createObjectURL(file) })
    event.target.value = ""
  }

  const addPhotos = (event) => {
    const files = [...event.target.files]
    const type = (file) => (file.type.startsWith("video/") ? "video" : "image")
    setPhotos([...photos, ...files.map((file) => withKey({ type: type(file), file, preview: URL.createObjectURL(file), alt: "" }))])
    event.target.value = ""
  }

  const updatePhoto = (key, changes) =>
    setPhotos(photos.map((photo) => (photo.key === key ? { ...photo, ...changes } : photo)))

  const movePhoto = (index, step) => {
    const next = [...photos]
    const [photo] = next.splice(index, 1)
    next.splice(index + step, 0, photo)
    setPhotos(next)
  }

  const updateLink = (key, changes) =>
    setCadLinks(cadLinks.map((link) => (link.key === key ? { ...link, ...changes } : link)))

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!fields.name.trim() || !fields.year) {
      setMessage("Please fill out the robot's name and year")
      return
    }

    setLoading(true)
    setMessage("")

    try {
      // Upload any new photos first, so the robot is saved with their links
      const coverImage = cover.file ? (await uploadImage(cover.file)).secure_url : cover.url
      const uploaded = []
      for (const [index, photo] of photos.entries()) {
        if (photo.file) setMessage(`Uploading ${photo.type === "video" ? "video" : "photo"} ${index + 1} of ${photos.length}...`)
        const upload = photo.type === "video" ? uploadVideo : uploadImage
        const url = photo.file ? (await upload(photo.file)).secure_url : photo.url
        uploaded.push({ url, alt: photo.alt.trim(), type: photo.type })
      }
      setMessage("")

      await onSubmit({
        name: fields.name,
        year: Number(fields.year),
        game: fields.game,
        summary: fields.summary,
        description: fields.description,
        coverImage,
        coverImageAlt: fields.coverImageAlt,
        photos: uploaded,
        cadLinks: cadLinks.map(({ label, url }) => ({ label, url })).filter((l) => l.label.trim() || l.url.trim()),
        viewerUrl: fields.viewerUrl.trim(),
        gameVideoUrl: fields.gameVideoUrl.trim(),
        robotVideoUrl: fields.robotVideoUrl.trim(),
        highlights: fields.highlights.split("\n").map((h) => h.trim()).filter(Boolean),
        isVisible: fields.isVisible,
      })
    } catch (error) {
      setMessage(error.message || "Something went wrong! Please try again.")
      setLoading(false)
    }
  }

  const coverShown = cover.preview || cover.url

  return (
    <form onSubmit={handleSubmit} className="sponsorForm robotForm">
      <div className="formRow">
        <div className="formGroup">
          <label htmlFor="robot-name">Robot name</label>
          <input id="robot-name" type="text" maxLength={80} placeholder="e.g. Iron Lancer" value={fields.name} onChange={set("name")} required />
        </div>

        <div className="formGroup">
          <label htmlFor="robot-year">Season</label>
          <select id="robot-year" value={fields.year} onChange={set("year")}>
            {Array.from({ length: NEXT_YEAR - FIRST_YEAR + 1 }, (_, i) => NEXT_YEAR - i).map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        <div className="formGroup">
          <label htmlFor="robot-game">Game</label>
          <input id="robot-game" type="text" maxLength={80} placeholder="e.g. REEFSCAPE" value={fields.game} onChange={set("game")} />
        </div>

        <div className="formGroup">
          <label htmlFor="robot-visible">On the website</label>
          <select
            id="robot-visible"
            value={fields.isVisible ? "shown" : "hidden"}
            onChange={(event) => setFields({ ...fields, isVisible: event.target.value === "shown" })}
          >
            <option value="shown">Shown</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
      </div>

      <div className="formGroup">
        <label htmlFor="robot-summary">Short summary (on the home page card)</label>
        <input id="robot-summary" type="text" maxLength={300} placeholder="One or two sentences about this robot" value={fields.summary} onChange={set("summary")} />
      </div>

      <div className="formGroup">
        <label htmlFor="robot-description">Full write-up (on the robot's page)</label>
        <textarea
          id="robot-description"
          rows={8}
          placeholder="What the robot did, how it worked, how the season went... Leave a blank line between paragraphs."
          value={fields.description}
          onChange={set("description")}
        />
      </div>

      <div className="formGroup">
        <label htmlFor="robot-highlights">Highlights</label>
        <textarea
          id="robot-highlights"
          rows={4}
          placeholder={"Swerve drive\nRegional finalist\nScores in the high goal"}
          value={fields.highlights}
          onChange={set("highlights")}
        />
        <p className="fieldHint inline">One per line: features, awards or results. Shown as a list on the robot's page.</p>
      </div>

      {/* ---------- Cover photo ---------- */}
      <div className="formSection">
        <h2>Cover photo</h2>
        <p className="fieldHint inline">Shown on the home page card and at the top of the robot's page. Landscape works best.</p>

        <label htmlFor="robot-cover" className="logoUpload">
          {coverShown ? (
            <>
              <img src={coverShown} alt="Cover preview" className="photoPreview" />
              <span className="uploadHint">Click to replace</span>
            </>
          ) : (
            <>
              <span className="uploadIcon">↑</span>
              <span className="uploadText">Click to upload a cover photo</span>
              <span className="uploadHint">Image file, up to 25MB</span>
            </>
          )}
        </label>
        <input id="robot-cover" type="file" accept="image/*" onChange={chooseCover} hidden />

        {coverShown && (
          <>
            <div className="formGroup">
              <label htmlFor="robot-cover-alt">Cover photo description</label>
              <input
                id="robot-cover-alt"
                type="text"
                maxLength={200}
                placeholder="e.g. The robot on the field at the Idaho Regional"
                value={fields.coverImageAlt}
                onChange={set("coverImageAlt")}
              />
            </div>
            <button type="button" className="textButton" onClick={() => setCover({ url: "", file: null, preview: null })}>
              Remove cover photo
            </button>
          </>
        )}
      </div>

      {/* ---------- Gallery ---------- */}
      <div className="formSection">
        <h2>Photos and videos <span className="mutedText small">({photos.length})</span></h2>
        <p className="fieldHint inline">
          Shown on the robot's page in this order. Visitors click one to see it full size. Photos can be up to
          25MB and videos up to 100MB (a short MP4 clip loads fastest).
        </p>

        {photos.length > 0 && (
          <ul className="galleryEditor">
            {photos.map((photo, index) => (
              <li key={photo.key}>
                {photo.type === "video" ? (
                  <div className="galleryEditorVideo">
                    <video src={photo.preview || photo.url} muted preload="metadata" />
                    <span aria-hidden="true">▶</span>
                  </div>
                ) : (
                  <img src={photo.preview || photo.url} alt="" />
                )}
                <div className="galleryEditorFields">
                  <input
                    type="text"
                    maxLength={200}
                    aria-label={`Description for ${photo.type} ${index + 1}`}
                    placeholder={photo.type === "video" ? "Video description, e.g. Our autonomous routine" : "Photo description (for screen readers)"}
                    value={photo.alt}
                    onChange={(event) => updatePhoto(photo.key, { alt: event.target.value })}
                  />
                  <div className="galleryEditorActions">
                    {photo.file && <span className="mutedText small">New, uploads when you save</span>}
                    <button type="button" className="textButton" disabled={index === 0} onClick={() => movePhoto(index, -1)} aria-label="Move up">↑</button>
                    <button type="button" className="textButton" disabled={index === photos.length - 1} onClick={() => movePhoto(index, 1)} aria-label="Move down">↓</button>
                    <button type="button" className="textButton dangerText" onClick={() => setPhotos(photos.filter((p) => p.key !== photo.key))}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <label htmlFor="robot-photos" className="secondaryButton addPhotosButton">+ Add photos or videos</label>
        <input id="robot-photos" type="file" accept="image/*,video/*" multiple onChange={addPhotos} hidden />
      </div>

      {/* ---------- YouTube ---------- */}
      <div className="formSection">
        <h2>YouTube videos</h2>
        <p className="fieldHint inline">Shown side by side in a Videos section on the robot's page. Paste any YouTube link.</p>

        <div className="formGroup">
          <label htmlFor="robot-game-video">The game, from FIRST</label>
          <input
            id="robot-game-video"
            type="url"
            placeholder="https://www.youtube.com/watch?v=... (FIRST's game animation for that season)"
            value={fields.gameVideoUrl}
            onChange={set("gameVideoUrl")}
          />
        </div>

        <div className="formGroup">
          <label htmlFor="robot-robot-video">Our robot in action</label>
          <input
            id="robot-robot-video"
            type="url"
            placeholder="https://www.youtube.com/watch?v=... (from our YouTube channel)"
            value={fields.robotVideoUrl}
            onChange={set("robotVideoUrl")}
          />
        </div>
      </div>

      {/* ---------- CAD ---------- */}
      <div className="formSection">
        <h2>CAD and 3D model</h2>
        <p className="fieldHint inline">
          Links to the robot's CAD (Onshape, GrabCAD, a STEP file...). They're shown as buttons on the robot's page.
        </p>

        {cadLinks.map((link) => (
          <div className="formRow cadLinkRow" key={link.key}>
            <div className="formGroup">
              <label htmlFor={`cad-label-${link.key}`}>Link name</label>
              <input id={`cad-label-${link.key}`} type="text" maxLength={80} placeholder="e.g. Full robot in Onshape" value={link.label} onChange={(event) => updateLink(link.key, { label: event.target.value })} />
            </div>
            <div className="formGroup">
              <label htmlFor={`cad-url-${link.key}`}>Link</label>
              <input id={`cad-url-${link.key}`} type="url" placeholder="https://..." value={link.url} onChange={(event) => updateLink(link.key, { url: event.target.value })} />
            </div>
            <button type="button" className="textButton dangerText" onClick={() => setCadLinks(cadLinks.filter((l) => l.key !== link.key))}>
              Remove
            </button>
          </div>
        ))}

        <button type="button" className="secondaryButton" onClick={() => setCadLinks([...cadLinks, withKey({ label: "", url: "" })])}>
          + Add CAD link
        </button>

        <div className="formGroup">
          <label htmlFor="robot-viewer">3D viewer link (optional)</label>
          <input id="robot-viewer" type="url" placeholder="https://app.twinworks.com/viewer?..." value={fields.viewerUrl} onChange={set("viewerUrl")} />
          <p className="fieldHint inline">
            An embeddable 3D model link, such as a TwinWorks viewer link. Visitors can spin the robot around on its page.
          </p>
        </div>
      </div>

      {message && <p className="formMessage">{message}</p>}

      <button type="submit" className="submitSponsor" disabled={loading}>
        {loading ? submittingLabel : submitLabel}
      </button>

      {children}
    </form>
  )
}

export default RobotForm
