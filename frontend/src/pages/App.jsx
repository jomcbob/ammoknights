import { motion, useTransform, useScroll } from "motion/react"
import { Link } from "react-router"
import Header from "../components/Header"
import Footer from "../components/Footer"
import SponsorCarousel from "../components/SponsorCarousel"
import { useEffect, useState } from "react"
import RobotViewer from "../components/RobotViewer"
import { getHero, getMentors, getSections } from "../api_calls/get"
import HomeSection from "../components/HomeSection"

export default function App() {
  const { scrollYProgress } = useScroll()
  const [mentor, setMentor] = useState(0)
  const [mentors, setMentors] = useState([])
  const [sections, setSections] = useState([])
  const [hero, setHero] = useState(null)

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    })

    getMentors()
      .then(setMentors)
      .catch((error) => console.error("Failed to load mentors:", error))

    getHero()
      .then(setHero)
      .catch((error) => {
        console.error("Failed to load hero video:", error)
        // Fall back to the video that ships with the site
        setHero({ videoUrl: "/hero-gameplay.mp4", posterUrl: "" })
      })

    getSections()
      .then(setSections)
      .catch((error) => console.error("Failed to load sections:", error))
  }, [])

  const scale = useTransform(
    scrollYProgress,
    [0, 0.2],
    [1, 1.1]
  )

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.2],
    [1, 0.5]
  )

  return (
    <>
      <Header headerIsShown={false} />
      <section className="hero">

        {hero && (
          <video
            // key makes the browser load the new file if the video changes
            key={hero.videoUrl}
            className="heroVideo"
            src={hero.videoUrl}
            poster={hero.posterUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
          />
        )}

        <div className="heroText">
          <motion.h1
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            style={{ scale, opacity }}
            className="large"
          >
            AMMOKNIGHTS
          </motion.h1>
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 1 }}
          >
            <Link
              to="https://www.firstinspires.org/about"
              target="_blank"
              rel="noopener noreferrer"
              className="small"
            >
              FRC Team #1566
            </Link>
          </motion.span>
        </div>

      </section>

      <section>
        <RobotViewer />
      </section>

      {/* Editable sections from the admin site. The photo side alternates: text first, then photo first, ... */}
      {sections.map((section, index) => (
        <HomeSection key={section.id} section={section} imageFirst={index % 2 === 1} />
      ))}

      <section className="light-blue carousel">
        <div className="reviewCarousel">
          <h2 className="header">Many thanks to our Sponsors!</h2>

          <SponsorCarousel />
          <div className="moreSponserOptions">
            <Link to='/sponsors/view'>View All Sponsors</Link>
            <Link to='/sponsors/become'>Become A Sponsor</Link>
            {/* <Link to='/sponsors/impact'>Sponsorship Impact</Link> */}
          </div>
        </div>
      </section>

      {mentors.length > 0 && (
        <section className="sectionLight mentorCarousel">
          <h2 className="header">Meet Our Mentors</h2>
          <div className="mentorViewport">
            <div
              className="mentorTrack"
              style={{ transform: `translateX(${mentor * -100}%)` }}
            >
              {mentors.map((mentor) => (
                <div key={mentor.id} className="mentor">
                  <img src={mentor.photo || "/teamphotos/mentors.jpg"} alt={mentor.name} />

                  <div className="mentorInfo">
                    <h3>{mentor.name}</h3>

                    <p className="mentorYears">
                      {mentor.yearsWithTeam === 0
                        ? <>First year with the team</>
                        : <><strong>{mentor.yearsWithTeam}</strong> {mentor.yearsWithTeam === 1 ? "year" : "years"} with the team</>}
                    </p>

                    <p className="mentorBio">
                      "{mentor.bio}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cycleMentorCardButtons">
            <button
              disabled={mentor === 0}
              onClick={() =>
                setMentor(prev => Math.max(prev - 1, 0))
              }
            >
              <img src="/arrow-left.svg" alt="previous mentor" />
            </button>
            <button
              // plus one because mentor is 0 indexed and arr.length is not
              disabled={mentor + 1 === mentors.length}
              onClick={() =>
                setMentor(prev => Math.min(prev + 1, mentors.length - 1))
              }
            >
              <img src="/arrow-right.svg" alt="next mentor" />
            </button>
          </div>
        </section>
      )}

      <Footer />
    </>
  )
}