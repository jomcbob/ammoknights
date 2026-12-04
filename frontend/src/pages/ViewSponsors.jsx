import { Link } from "react-router"
import useTiers, { tierRange } from "../hooks/useTiers"
import Header from "../components/Header"
import Footer from "../components/Footer"
import { useEffect, useState } from "react"
import { getAllSponsors } from "../api_calls/get"

export default function ViewSponsors() {
  const [sponsors, setSponsors] = useState([])

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    })

    const loadSponsors = async () => {
      try {
        setSponsors(await getAllSponsors())
      } catch (error) {
        console.error("Failed to load sponsors:", error)
      }
    }

    loadSponsors()
  }, [])

  // Highest tier first, only tiers set to be listed (in the admin panel)
  const { tiers, failed } = useTiers()
  const sortedLevels = (tiers ?? [])
    .filter((level) => level.listedOnSite)
    .reverse()

  return (
    <main className="page">
      <Header />

      <section className="section pageTop">
        <div className="container tierList">
          <div className="pageIntro">
            <span className="eyebrow">Thank you</span>
            <h1>Our Sponsors</h1>
            <p>
              These businesses and people make the Ammoknights possible.
              Sponsors are grouped by what they've given in the last 12 months.
            </p>
          </div>

          {failed && <p>Sorry, the sponsor list couldn't be loaded. Please try again later.</p>}

          {sortedLevels.map((level) => {
            // The backend works out each sponsor's tier (there's only one Title Sponsor)
            const levelSponsors = sponsors
              .filter((sponsor) => sponsor.tier === level.name)
              .sort((a, b) => Number(b.amountDonated) - Number(a.amountDonated))

            return (
              <div
                key={level.name}
                style={{ "--tier": level.color }}
                className="card sponsorTier"
              >
                <div className="tierHeader">
                  <div>
                    <span className="tierBadge">{level.name}</span>
                    <p className="sponsorDescription">{level.description}</p>
                  </div>
                  <span className="sponsorRange">{tierRange(level)}</span>
                </div>

                {levelSponsors.length > 0 ? (
                  <div className="sponsors">
                    {levelSponsors.map((sponsor) => (
                      <a
                        href={sponsor.websiteUrl || undefined}
                        className="sponsor"
                        key={sponsor.id}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <div className="sponsorLogo">
                          {sponsor.logo
                            ? <img src={sponsor.logo} alt={sponsor.name} />
                            : <span className="nameLogo">{sponsor.name}</span>}
                        </div>

                        <span className="sponsorAmount">
                          ${sponsor.amountDonated.toLocaleString()}
                          {" · "}
                          {{ SERVICE: "Service", MIXED: "Cash & Service" }[sponsor.donationType] ?? "Cash"}
                        </span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <Link to="/sponsors/become" className="emptyTier">
                    This spot is open. Become our {level.isTitle ? level.name : `first ${level.name} sponsor`} →
                  </Link>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <Footer />
    </main>
  )
}
