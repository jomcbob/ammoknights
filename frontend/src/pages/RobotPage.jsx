import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import Header from "../components/Header"
import Footer from "../components/Footer"
import RobotViewer from "../components/RobotViewer"
import { getRobot } from "../api_calls/get"
import sized from "../utils/image"

// "https://www.youtube.com/watch?v=<id>" -> a privacy-friendly embed link
const youtubeEmbed = (url) => {
  try {
    const id = new URL(url).searchParams.get("v")
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
  } catch {
    return null
  }
}

// Full-screen photo and video viewer. Arrow keys move between photos, Escape closes.
const Lightbox = ({ photos, index, onChange, onClose }) => {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose()
      if (event.key === "ArrowRight") onChange((index + 1) % photos.length)
      if (event.key === "ArrowLeft") onChange((index - 1 + photos.length) % photos.length)
    }
    window.addEventListener("keydown", onKey)
    // Stop the page behind from scrolling
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [index, photos.length, onChange, onClose])

  const photo = photos[index]

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo and video viewer" onClick={onClose}>
      {photo.type === "video" ? (
        // key restarts the player when moving to another video
        <video key={photo.url} src={photo.url} controls autoPlay playsInline onClick={(event) => event.stopPropagation()} />
      ) : (
        <img src={sized(photo.url, 2400)} alt={photo.alt} onClick={(event) => event.stopPropagation()} />
      )}

      {photos.length > 1 && (
        <>
          <button
            type="button"
            className="lightboxNav prev"
            aria-label="Previous photo"
            onClick={(event) => { event.stopPropagation(); onChange((index - 1 + photos.length) % photos.length) }}
          >
            ‹
          </button>
          <button
            type="button"
            className="lightboxNav next"
            aria-label="Next photo"
            onClick={(event) => { event.stopPropagation(); onChange((index + 1) % photos.length) }}
          >
            ›
          </button>
        </>
      )}

      <div className="lightboxCaption">
        {photo.alt && <span>{photo.alt}</span>}
        <span className="lightboxCount">{index + 1} / {photos.length}</span>
      </div>

      <button type="button" className="lightboxClose" aria-label="Close photo viewer" onClick={onClose}>×</button>
    </div>
  )
}

// One robot's page: /robots/:slug
export default function RobotPage() {
  const { slug } = useParams()
  // undefined = loading, null = not found
  const [robot, setRobot] = useState(undefined)
  const [failed, setFailed] = useState(false)
  const [photoIndex, setPhotoIndex] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 })
    let cancelled = false
    getRobot(slug)
      .then((result) => {
        if (cancelled) return
        setRobot(result)
        if (result) document.title = `${result.name} (${result.year}) | Ammoknights`
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      document.title = "Ammoknights"
    }
  }, [slug])

  if (failed || robot === null) {
    return (
      <main className="page">
        <Header />
        <section className="pageHero center">
          <div className="pageHeroContent">
            <h1>{failed ? "Couldn't load this robot" : "Robot not found"}</h1>
            <p className="lead">
              {failed ? "Please try again in a moment." : "This robot may have been renamed or taken off the website."}
            </p>
            <div className="buttonRow">
              <Link className="btn" to="/#robots">See all robots</Link>
            </div>
          </div>
        </section>
        <Footer />
      </main>
    )
  }

  if (!robot) {
    return (
      <main className="page">
        <Header />
        <section className="pageHero center"><div className="pageHeroContent"><p className="lead">Loading robot...</p></div></section>
      </main>
    )
  }

  const paragraphs = robot.description.split(/\n\s*\n/).filter((p) => p.trim())
  const youtube = [
    { url: robot.gameVideoUrl, label: robot.game ? `The ${robot.year} game: ${robot.game}` : `The ${robot.year} game`, note: "Official game animation from FIRST" },
    { url: robot.robotVideoUrl, label: `${robot.name} in action`, note: "From our YouTube channel" },
  ].filter((video) => youtubeEmbed(video.url))
  const hasAbout = paragraphs.length > 0 || robot.highlights.length > 0

  return (
    <main className="page">
      <Header />

      <section className="pageHero robotHero">
        {robot.coverImage && (
          <>
            <img className="pageHeroImage" src={sized(robot.coverImage, 2000)} alt={robot.coverImageAlt} />
            <div className="pageHeroShade" />
          </>
        )}

        <div className="pageHeroContent">
          <Link to="/#robots" className="robotBack">← All robots</Link>
          <span className="eyebrow">{robot.year} season{robot.game && ` · ${robot.game}`}</span>
          <h1>{robot.name}</h1>
          {robot.summary && <p className="lead">{robot.summary}</p>}

          {(robot.photos.length > 0 || youtube.length > 0 || robot.cadLinks.length > 0 || robot.viewerUrl) && (
            <div className="buttonRow">
              {youtube.length > 0 && <a className="btn" href="#videos">Watch videos</a>}
              {robot.photos.length > 0 && <a className={youtube.length > 0 ? "btn secondary" : "btn"} href="#photos">See photos</a>}
              {robot.viewerUrl && <a className="btn secondary" href="#model">Explore in 3D</a>}
              {robot.cadLinks.length > 0 && <a className="btn secondary" href="#cad">CAD files</a>}
            </div>
          )}
        </div>
      </section>

      {hasAbout && (
        <section className="section">
          <div className="container">
            <div className={robot.highlights.length > 0 && paragraphs.length > 0 ? "split top" : "container narrow"}>
              {paragraphs.length > 0 && (
                <div>
                  <div className="sectionHeading left">
                    <span className="eyebrow">About the robot</span>
                    <h2>The {robot.year} season</h2>
                  </div>
                  <div className="prose">
                    {paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                  </div>
                </div>
              )}

              {robot.highlights.length > 0 && (
                <div className="card robotHighlights">
                  <h3>Highlights</h3>
                  <ul>
                    {robot.highlights.map((highlight, i) => <li key={i}>{highlight}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {youtube.length > 0 && (
        <section className="section alt" id="videos">
          <div className="container">
            <div className="sectionHeading">
              <span className="eyebrow">Watch</span>
              <h2>Videos</h2>
            </div>

            <div className={`grid ${youtube.length > 1 ? "cols-2" : "robotSingleVideo"} robotVideos`}>
              {youtube.map((video) => (
                <figure key={video.url} className="robotVideo">
                  <div className="videoFrame">
                    <iframe
                      src={youtubeEmbed(video.url)}
                      title={video.label}
                      loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <figcaption>
                    <strong>{video.label}</strong>
                    <span>{video.note}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {robot.viewerUrl && (
        <section className={`section${youtube.length > 0 ? "" : " alt"}`} id="model">
          <div className="container">
            <div className="sectionHeading">
              <span className="eyebrow">Interactive</span>
              <h2>Explore {robot.name} in 3D</h2>
            </div>
            <RobotViewer src={robot.viewerUrl} title={`3D model of ${robot.name}`} />
          </div>
        </section>
      )}

      {robot.photos.length > 0 && (
        <section className="section" id="photos">
          <div className="container">
            <div className="sectionHeading">
              <span className="eyebrow">Gallery</span>
              <h2>{robot.photos.some((p) => p.type === "video") ? "Photos and videos" : "Photos"}</h2>
            </div>

            <div className="robotGallery">
              {robot.photos.map((photo, i) => (
                <button
                  key={photo.url + i}
                  type="button"
                  className={`robotGalleryItem${photo.type === "video" ? " isVideo" : ""}`}
                  onClick={() => setPhotoIndex(i)}
                  aria-label={photo.type === "video" ? `Play video${photo.alt ? `: ${photo.alt}` : ""}` : undefined}
                >
                  {photo.type === "video"
                    // #t=0.1 makes browsers show the first frame as a preview
                    ? <video src={`${photo.url}#t=0.1`} muted playsInline preload="metadata" />
                    : <img src={sized(photo.url, 800)} alt={photo.alt} loading="lazy" />}
                  {photo.type === "video" && <span className="robotGalleryPlay" aria-hidden="true">▶</span>}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section alt" id="cad">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">For builders</span>
            <h2>CAD and design files</h2>
            {robot.cadLinks.length > 0 && (
              <p>See how {robot.name} was designed. Other teams are welcome to learn from it.</p>
            )}
          </div>

          {robot.cadLinks.length > 0 ? (
            <div className="grid robotCadLinks">
              {robot.cadLinks.map((link) => (
                <a key={link.url} className="card hover robotCadLink" href={link.url} target="_blank" rel="noopener noreferrer">
                  <h3>{link.label}</h3>
                  <span className="textLink">Open ↗</span>
                </a>
              ))}
            </div>
          ) : (
            <div className="card robotCadEmpty">
              <h3>CAD not available</h3>
              <p>The CAD for {robot.name} isn't available to share right now.</p>
            </div>
          )}
        </div>
      </section>

      {photoIndex !== null && (
        <Lightbox
          photos={robot.photos}
          index={photoIndex}
          onChange={setPhotoIndex}
          onClose={() => setPhotoIndex(null)}
        />
      )}

      <Footer />
    </main>
  )
}
