import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { getAllSponsors } from "../api_calls/get"

// How fast the logos move, in seconds per logo
const SECONDS_PER_LOGO = 3

// One copy of the sponsor logos.
// Copies after the first are hidden from screen readers and keyboard focus.
const SponsorSet = ({ sponsors, setRef, hidden }) => (
  <div className="carouselSet" ref={setRef} aria-hidden={hidden || undefined}>
    {sponsors.map((sponsor) => (
      <a
        href={sponsor.websiteUrl || undefined}
        key={sponsor.id}
        className="sponser"
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={hidden ? -1 : undefined}
      >
        {sponsor.logo ? <img src={sponsor.logo} alt={sponsor.name} /> : sponsor.name}
      </a>
    ))}
  </div>
)

// Endless scrolling row of sponsor logos.
// The track holds two identical halves and slides left by exactly one half, then
// starts over, which looks seamless. Each half repeats the logos enough times to
// be at least as wide as the screen, so there's never an empty gap on the right.
const SponsorCarousel = () => {
  const [sponsors, setSponsors] = useState([])
  const [copiesPerHalf, setCopiesPerHalf] = useState(1)
  const viewportRef = useRef(null)
  const setRef = useRef(null)

  useEffect(() => {
    getAllSponsors()
      // Only sponsors whose tier is set to show in the carousel (in the admin panel)
      .then((all) => setSponsors(all.filter((sponsor) => sponsor.inCarousel)))
      .catch((error) => console.error("Failed to load sponsors:", error))
  }, [])

  // Work out how many copies are needed to fill the screen, and again on resize
  useLayoutEffect(() => {
    if (sponsors.length === 0) return

    const measure = () => {
      const setWidth = setRef.current?.offsetWidth
      const viewportWidth = viewportRef.current?.offsetWidth
      if (!setWidth || !viewportWidth) return
      setCopiesPerHalf(Math.max(1, Math.ceil(viewportWidth / setWidth)))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewportRef.current)
    return () => observer.disconnect()
  }, [sponsors])

  if (sponsors.length === 0) return null

  // Two halves, each made of copiesPerHalf copies of the logos
  const totalCopies = copiesPerHalf * 2
  const duration = sponsors.length * copiesPerHalf * SECONDS_PER_LOGO

  return (
    <div className="carouselViewport" ref={viewportRef}>
      <div className="carousel-track" style={{ animationDuration: `${duration}s` }}>
        {Array.from({ length: totalCopies }, (_, index) => (
          <SponsorSet
            key={index}
            sponsors={sponsors}
            setRef={index === 0 ? setRef : undefined}
            hidden={index > 0}
          />
        ))}
      </div>
    </div>
  )
}

export default SponsorCarousel
