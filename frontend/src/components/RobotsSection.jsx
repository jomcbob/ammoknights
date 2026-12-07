import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { getRobots } from "../api_calls/get"
import sized from "../utils/image"

// The team's first season. If our records reach back this far, there's nothing missing to explain.
const FOUNDED = 2005

// How many robot cards fit side by side at each screen width
const perViewFor = (width) => (width >= 1000 ? 3 : width >= 640 ? 2 : 1)

const usePerView = () => {
  const [perView, setPerView] = useState(() => perViewFor(window.innerWidth))
  useEffect(() => {
    const onResize = () => setPerView(perViewFor(window.innerWidth))
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])
  return perView
}

// "Our Robots" on the home page: a click-through row of robot cards, newest season first.
// Like the mentor slider, but shows several robots at a time (3 on wide screens, 2 on
// tablets, 1 on phones) and moves one robot per click. Swipe works on touch screens.
// Hidden until there's at least one robot, so the page never shows an empty section.
const RobotsSection = () => {
  const [robots, setRobots] = useState([])
  const [index, setIndex] = useState(0)
  const perView = usePerView()
  const touchStartX = useRef(null)

  useEffect(() => {
    getRobots()
      .then((list) => {
        setRobots(list)
        // Coming from a robot page's "All robots" link (/#robots): scroll here once the cards exist
        if (window.location.hash === "#robots" && list.length > 0) {
          requestAnimationFrame(() => document.getElementById("robots")?.scrollIntoView({ behavior: "smooth" }))
        }
      })
      .catch((error) => console.error("Failed to load robots:", error))
  }, [])

  if (robots.length === 0) return null

  // After the oldest robot, a card explains that older robots weren't recorded
  const oldestYear = Math.min(...robots.map((robot) => robot.year))
  const showRecordsNote = oldestYear > FOUNDED
  const slots = robots.length + (showRecordsNote ? 1 : 0)

  // The furthest we can slide while still filling every spot (changes with screen width)
  const maxIndex = Math.max(slots - perView, 0)
  const current = Math.min(index, maxIndex)
  const go = (next) => setIndex(Math.max(0, Math.min(next, maxIndex)))

  const onTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX
  }
  const onTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const moved = event.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(moved) > 50) go(current + (moved < 0 ? 1 : -1))
  }

  // The count only counts robots, not the records card
  const first = Math.min(current + 1, robots.length)
  const last = Math.min(current + perView, robots.length)
  // Phones show one card at a time: a dot per robot gets too wide, so they get
  // "2019 · 5 of 11" instead (and "Before 2015" on the records card)
  const compact = perView === 1
  const compactLabel = current < robots.length
    ? <><strong>{robots[current].year}</strong> · {current + 1} of {robots.length}</>
    : <strong>Before {oldestYear}</strong>

  return (
    <section className="section alt" id="robots">
      <div className="container">
        <div className="sectionHeading">
          <span className="eyebrow">Built by students</span>
          <h2>Our Robots</h2>
          <p>Every season brings a new game and a new robot. Click one to see photos, details and its CAD.</p>
        </div>

        <div
          className="robotCarousel"
          role="region"
          aria-roledescription="carousel"
          aria-label="Our robots"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="robotTrack" style={{ "--per-view": perView, "--index": current }}>
            {robots.map((robot, i) => {
              const visible = i >= current && i < current + perView
              return (
                <Link
                  key={robot.id}
                  to={`/robots/${robot.slug}`}
                  className="card hover robotCard"
                  // Cards slid out of view can't be tabbed to or read out
                  aria-hidden={!visible}
                  tabIndex={visible ? undefined : -1}
                >
                  <div className="robotCardImage">
                    {robot.coverImage
                      ? <img src={sized(robot.coverImage, 800)} alt={robot.coverImageAlt} loading="lazy" />
                      : <span aria-hidden="true">{robot.year}</span>}
                  </div>
                  <div className="robotCardBody">
                    <span className="eyebrow">{robot.year}{robot.game && ` · ${robot.game}`}</span>
                    <h3>{robot.name}</h3>
                    {robot.summary && <p>{robot.summary}</p>}
                    <span className="textLink">View robot →</span>
                  </div>
                </Link>
              )
            })}

            {showRecordsNote && (
              <div
                className="card robotRecordsNote"
                aria-hidden={!(robots.length >= current && robots.length < current + perView)}
              >
                <span className="eyebrow">Before {oldestYear}</span>
                <h3>That's as far back as our records go</h3>
                <p>
                  We didn't keep records of the robots we built before {oldestYear}. The Ammoknights
                  have been building robots since {FOUNDED}, so there are plenty more we'd love to find.
                </p>
                <Link to="/contact" className="textLink">Have photos of an older robot? Let us know →</Link>
              </div>
            )}
          </div>
        </div>

        {/* Only needed when there are more robots than fit on screen */}
        {maxIndex > 0 && (
          <div className="robotCarouselControls">
            <span className={compact ? "robotCarouselCount compact" : "robotCarouselCount"} aria-live="polite">
              {compact ? compactLabel : <>{first === last ? first : `${first}–${last}`} of {robots.length}</>}
            </span>

            {!compact && <div className="robotCarouselDots" aria-hidden="true">
              {Array.from({ length: maxIndex + 1 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  tabIndex={-1}
                  className={i === current ? "active" : ""}
                  onClick={() => go(i)}
                />
              ))}
            </div>}

            <div className="mentorButtons robotCarouselButtons">
              <button type="button" disabled={current === 0} onClick={() => go(current - 1)}>
                <img src="/arrow-left.svg" alt="Previous robots" />
              </button>
              <button type="button" disabled={current === maxIndex} onClick={() => go(current + 1)}>
                <img src="/arrow-right.svg" alt="Next robots" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default RobotsSection
