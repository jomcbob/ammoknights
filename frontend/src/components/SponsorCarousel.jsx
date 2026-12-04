import { useEffect, useState } from "react"
import { getAllSponsors } from "../api_calls/get"

const SponsorTrack = ({ sponsors }) => {
  if (!sponsors) {
    return null
  }
  return sponsors.map((sponsor) => (
    <a
      href={sponsor.websiteUrl || undefined}
      key={sponsor.id}
      className="sponser"
      target="_blank"
      rel="noopener noreferrer"
    >
      {sponsor.logo ?
        <img src={sponsor.logo} alt={sponsor.name} />
        :
        sponsor.name}
    </a>
  ))
}

const SponsorCarousel = () => {
  const [sponsors, setSponsors] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAllSponsors()
        const correctTier = res.filter(sponsor => sponsor.amountDonated >= 2000)
        setSponsors(correctTier)
      } catch (error) {
        console.error("Failed to load sponsors:", error)
      }
    }

    load()
  }, [])

  return (
    <div className="carousel-track">
      {/* we need two of the same thing to create the endless track effect */}
      <SponsorTrack sponsors={sponsors} />
      <SponsorTrack sponsors={sponsors} />
    </div>
  )
}

export default SponsorCarousel