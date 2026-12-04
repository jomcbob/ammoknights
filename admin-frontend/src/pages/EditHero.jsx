import { useEffect, useState } from "react"
import { getHero } from "../api_calls/get"
import { updateHero } from "../api_calls/patch"
import uploadImage, { uploadVideo } from "../utils/uploadImage"
import siteImage from "../utils/siteImage"
import { formatDateTime } from "../utils/dates"

// The video that ships with the website, in case you want to go back to it
const DEFAULT_VIDEO = "/hero-gameplay.mp4"

const formatSize = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`

const EditHero = () => {
  const [hero, setHero] = useState(null)
  const [videoFile, setVideoFile] = useState(null)
  const [videoPreview, setVideoPreview] = useState(null)
  const [videoLink, setVideoLink] = useState("")
  const [posterUrl, setPosterUrl] = useState("")
  const [posterFile, setPosterFile] = useState(null)
  const [posterPreview, setPosterPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  const load = () =>
    getHero()
      .then((data) => {
        setHero(data)
        setPosterUrl(data.posterUrl)
      })
      .catch((err) => setError(err.message))

  useEffect(() => {
    load()
  }, [])

  const [dragging, setDragging] = useState(false)

  const setVideo = (file) => {
    if (!file) return
    if (!file.type.startsWith("video/")) {
      setError("That file isn't a video. Pick an MP4, MOV or WebM file.")
      return
    }
    setError("")
    setVideoFile(file)
    setVideoPreview(URL.createObjectURL(file))
    setVideoLink("")
  }

  const chooseVideo = (event) => {
    setVideo(event.target.files[0])
    // Let the same file be picked again after it's cleared
    event.target.value = ""
  }

  const dropVideo = (event) => {
    event.preventDefault()
    setDragging(false)
    setVideo(event.dataTransfer.files[0])
  }

  const clearVideo = () => {
    setVideoFile(null)
    setVideoPreview(null)
  }

  const choosePoster = (event) => {
    const file = event.target.files[0]
    setPosterFile(file ?? null)
    setPosterPreview(file ? URL.createObjectURL(file) : null)
  }

  const removePoster = () => {
    setPosterFile(null)
    setPosterPreview(null)
    setPosterUrl("")
  }

  const resetChanges = () => {
    setVideoFile(null)
    setVideoPreview(null)
    setVideoLink("")
    setPosterFile(null)
    setPosterPreview(null)
    setPosterUrl(hero?.posterUrl ?? "")
  }

  const hasChanges =
    Boolean(videoFile || videoLink.trim() || posterFile) || (hero && posterUrl !== hero.posterUrl)

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")

    try {
      const changes = {}

      if (videoFile) {
        setStatus("Uploading video... large files can take a minute.")
        changes.videoUrl = (await uploadVideo(videoFile)).secure_url
      } else if (videoLink.trim()) {
        changes.videoUrl = videoLink.trim()
      }

      if (posterFile) {
        setStatus("Uploading poster image...")
        changes.posterUrl = (await uploadImage(posterFile)).secure_url
      } else if (posterUrl !== hero.posterUrl) {
        changes.posterUrl = posterUrl
      }

      setStatus("Saving...")
      const saved = await updateHero(changes)
      setHero(saved)
      resetChanges()
      setPosterUrl(saved.posterUrl)
      setStatus("Saved! The new video is live on the home page.")
    } catch (err) {
      setError(err.message)
      setStatus("")
    }
    setSaving(false)
  }

  const useDefaultVideo = () => {
    setVideoFile(null)
    setVideoPreview(null)
    setVideoLink(DEFAULT_VIDEO)
  }

  // What the hero will look like after saving
  const previewVideo = videoPreview || siteImage(videoLink.trim() || hero?.videoUrl)
  const previewPoster = posterPreview || siteImage(posterUrl)

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard heroCard">
        <div className="addSponsorHeader">
          <h1>Hero Video</h1>
          <p>The full-screen video behind "AMMOKNIGHTS" at the top of the home page.</p>
        </div>

        {error && <p className="formMessage">{error}</p>}

        {!hero && !error && <p className="mutedText">Loading...</p>}

        {hero && (
          <form className="sponsorForm" onSubmit={save}>
            <div className="heroPreview">
              {previewVideo && (
                <video
                  key={previewVideo}
                  src={previewVideo}
                  poster={previewPoster || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                />
              )}
              <span className="heroPreviewLabel">
                {hasChanges ? "Preview (not saved yet)" : "Live now"}
              </span>
            </div>

            <p className="fieldHint inline">
              Current video: <code>{hero.videoUrl}</code>
              {hero.updatedAt && <> · last changed {formatDateTime(hero.updatedAt)}</>}
            </p>

            <fieldset className="formSection">
              <legend>Change the video</legend>

              <div className="formGroup">
                <span className="fieldLabel">Upload a video file</span>

                {videoFile ? (
                  <div className="videoFileChip">
                    <svg className="videoFileIcon" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 5h11a2 2 0 0 1 2 2v2.5l4-2.5v10l-4-2.5V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
                    </svg>
                    <div className="videoFileInfo">
                      <strong title={videoFile.name}>{videoFile.name}</strong>
                      <span>{formatSize(videoFile.size)} · uploads when you save</span>
                    </div>
                    <label htmlFor="hero-video" className="secondaryButton">Change</label>
                    <button type="button" className="textButton" onClick={clearVideo}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="hero-video"
                    className={`videoDropzone${dragging ? " dragging" : ""}`}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragging(true)
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={dropVideo}
                  >
                    <svg className="videoDropIcon" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                    </svg>
                    <span className="videoDropTitle">
                      <span className="videoDropLink">Choose a video</span> or drag it here
                    </span>
                    <span className="videoDropHint">MP4 recommended · up to 100MB</span>
                  </label>
                )}

                <input id="hero-video" type="file" accept="video/*" onChange={chooseVideo} hidden />
              </div>

              <div className="formGroup">
                <label htmlFor="hero-link">…or use a video link</label>
                <input
                  id="hero-link"
                  type="text"
                  placeholder="https://... or /hero-gameplay.mp4"
                  value={videoLink}
                  onChange={(e) => {
                    setVideoLink(e.target.value)
                    setVideoFile(null)
                    setVideoPreview(null)
                  }}
                />
              </div>

              {hero.videoUrl !== DEFAULT_VIDEO && (
                <button type="button" className="textButton" onClick={useDefaultVideo}>
                  Go back to the original gameplay video
                </button>
              )}

              <p className="fieldHint inline">
                Tip: keep it short and under ~10MB so the home page loads quickly. The video plays muted and on a loop.
              </p>
            </fieldset>

            <fieldset className="formSection">
              <legend>Poster image (optional)</legend>
              <p className="fieldHint inline">Shown while the video loads, and on devices that don't autoplay video.</p>

              {previewPoster && (
                <img src={previewPoster} alt="Poster preview" className="photoPreview" />
              )}

              <div className="formActions">
                <label htmlFor="hero-poster" className="secondaryButton">
                  {previewPoster ? "Replace image" : "Choose image"}
                </label>
                {previewPoster && (
                  <button type="button" className="textButton" onClick={removePoster}>
                    Remove image
                  </button>
                )}
              </div>
              <input id="hero-poster" type="file" accept="image/*" onChange={choosePoster} hidden />
            </fieldset>

            {status && <p className="formMessage">{status}</p>}

            <div className="formActions">
              <button type="submit" className="submitSponsor" disabled={saving || !hasChanges}>
                {saving ? "Saving..." : "Save Hero"}
              </button>
            </div>

            {hasChanges && !saving && (
              <button type="button" className="textButton" onClick={resetChanges}>
                Discard changes
              </button>
            )}
          </form>
        )}
      </div>
    </main>
  )
}

export default EditHero
