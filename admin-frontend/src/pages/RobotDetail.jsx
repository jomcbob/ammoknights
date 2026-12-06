import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { getRobot } from "../api_calls/get"
import { updateRobot } from "../api_calls/patch"
import { PUBLIC_SITE } from "../utils/site"

// Robots → View: everything about one robot, with links to edit it or see it on the website
const RobotDetail = () => {
  const { id } = useParams()
  const [robot, setRobot] = useState(null)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getRobot(id)
      .then(setRobot)
      .catch((err) => setError(err.message))
  }, [id])

  const toggleVisible = async () => {
    setSaving(true)
    setError("")
    try {
      setRobot(await updateRobot(id, { isVisible: !robot.isVisible }))
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  if (!robot) {
    return (
      <main className="viewSponsorsPage">
        <Link to="/robots/view" className="backLink">← All robots</Link>
        {error ? <p className="formMessage">{error}</p> : <p className="emptyState">Loading robot...</p>}
      </main>
    )
  }

  const videos = robot.photos.filter((p) => p.type === "video")
  const photos = robot.photos.filter((p) => p.type !== "video")
  const youtube = [
    { label: "The game, from FIRST", url: robot.gameVideoUrl },
    { label: "Our robot in action", url: robot.robotVideoUrl },
  ]
  const paragraphs = robot.description.split(/\n\s*\n/).filter((p) => p.trim())

  return (
    <main className="viewSponsorsPage robotDetailPage">
      <Link to="/robots/view" className="backLink">← All robots</Link>

      <section className="sponsorProfile">
        <div className="robotThumb large">
          {robot.coverImage
            ? <img src={robot.coverImage} alt="" />
            : <span>{robot.name.charAt(0).toUpperCase()}</span>}
        </div>

        <div className="profileInfo">
          <h1>{robot.name}</h1>
          <span className="mutedText">{robot.year} season{robot.game && ` · ${robot.game}`}</span>
          <span>
            <span className={`statusBadge ${robot.isVisible ? "current" : "past"}`}>
              {robot.isVisible ? "Shown on the website" : "Hidden from the website"}
            </span>
          </span>
        </div>

        <div className="headerActions">
          {robot.isVisible && (
            <a href={`${PUBLIC_SITE}/robots/${robot.slug}`} target="_blank" rel="noreferrer" className="secondaryButton">
              View on website ↗
            </a>
          )}
          <button className="secondaryButton" onClick={toggleVisible} disabled={saving}>
            {robot.isVisible ? "Hide" : "Show"}
          </button>
          <Link to={`/history?area=robot&recordId=${robot.id}`} className="secondaryButton">History</Link>
          <Link to={`/robots/${robot.id}/edit`} className="primaryButton">Edit Robot</Link>
        </div>
      </section>

      {error && <p className="formMessage">{error}</p>}

      <div className="sponsorStats">
        <div className="statCard"><span>Photos</span><strong>{photos.length}</strong></div>
        <div className="statCard"><span>Videos</span><strong>{videos.length}</strong></div>
        <div className="statCard"><span>YouTube</span><strong>{youtube.filter((v) => v.url).length} of 2</strong></div>
        <div className="statCard"><span>CAD links</span><strong>{robot.cadLinks.length}</strong></div>
        <div className="statCard"><span>3D model</span><strong>{robot.viewerUrl ? "Yes" : "No"}</strong></div>
      </div>

      <section className="detailCard">
        <div className="detailCardHeader"><h2>Summary and write-up</h2></div>
        {robot.summary
          ? <p className="robotDetailSummary">{robot.summary}</p>
          : <p className="mutedText">No summary yet. It's shown on the home page card.</p>}
        {paragraphs.length > 0
          ? <div className="robotDetailText">{paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
          : <p className="mutedText">No write-up yet.</p>}
      </section>

      <section className="detailCard">
        <div className="detailCardHeader"><h2>Highlights</h2></div>
        {robot.highlights.length > 0
          ? <ul className="robotDetailList">{robot.highlights.map((h, i) => <li key={i}>{h}</li>)}</ul>
          : <p className="mutedText">No highlights yet.</p>}
      </section>

      <section className="detailCard">
        <div className="detailCardHeader"><h2>Photos and videos</h2></div>
        {robot.photos.length > 0 ? (
          <div className="robotDetailGallery">
            {robot.photos.map((item, i) => (
              <a key={item.url + i} href={item.url} target="_blank" rel="noreferrer" title={item.alt || undefined}>
                {item.type === "video"
                  ? <span className="galleryEditorVideo"><video src={item.url} muted preload="metadata" /><span aria-hidden="true">▶</span></span>
                  : <img src={item.url} alt={item.alt} loading="lazy" />}
              </a>
            ))}
          </div>
        ) : <p className="mutedText">No photos or videos yet.</p>}
      </section>

      <section className="detailCard">
        <div className="detailCardHeader"><h2>Links</h2></div>
        <dl className="robotDetailLinks">
          {youtube.map((video) => (
            <div key={video.label}>
              <dt>{video.label}</dt>
              <dd>{video.url ? <a href={video.url} target="_blank" rel="noreferrer">{video.url}</a> : <span className="mutedText">Not set</span>}</dd>
            </div>
          ))}
          <div>
            <dt>CAD</dt>
            <dd>
              {robot.cadLinks.length > 0 ? (
                <ul className="robotDetailList">
                  {robot.cadLinks.map((link) => (
                    <li key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></li>
                  ))}
                </ul>
              ) : <span className="mutedText">None. The robot's page says "CAD not available".</span>}
            </dd>
          </div>
          <div>
            <dt>3D viewer</dt>
            <dd>{robot.viewerUrl ? <a href={robot.viewerUrl} target="_blank" rel="noreferrer">{robot.viewerUrl}</a> : <span className="mutedText">Not set</span>}</dd>
          </div>
          <div>
            <dt>Page address</dt>
            <dd><code>/robots/{robot.slug}</code></dd>
          </div>
        </dl>
      </section>
    </main>
  )
}

export default RobotDetail
