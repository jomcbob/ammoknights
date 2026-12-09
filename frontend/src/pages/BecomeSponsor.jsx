import { useState } from "react"
import { useEffect } from "react"
import Header from "../components/Header"
import Footer from "../components/Footer"
import useTiers, { tierRange } from "../hooks/useTiers"
import { Link } from "react-router"
import { getMailingAddress } from "../api_calls/get"
import { PAYEE, TEAM_EMAIL, VENMO_URL, VENMO_HANDLE } from "../data/sponsorPayments"

const BecomeSponsor = () => {
  const [selectedLevel, setSelectedLevel] = useState("")
  // Sponsorship levels from the database (edited in the admin panel), lowest first
  const { tiers, failed } = useTiers()
  const sponsorshipLevels = tiers ?? []
  // Where checks go (edited in the admin panel). null while loading, false if it failed.
  const [mailingAddress, setMailingAddress] = useState(null)

  useEffect(() => {
    getMailingAddress()
      .then(setMailingAddress)
      .catch((error) => {
        console.error(error)
        setMailingAddress(false)
      })
  }, [])

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    })
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    const form = event.target
    const formData = new FormData(form)

    formData.append("access_key", "476545c3-a6e2-458b-ad0a-8ebd58e90b56")

    formData.append(
      "subject",
      `New Sponsorship Offer`
    )

    formData.append("from_name", "Ammoknights Sponsorship Form")

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        alert("Thank you! We've got your details and will add your business to our website. To finish, please mail a check or pay with Venmo (see \"How to pay\").")
        form.reset()
        setSelectedLevel("")
      } else {
        alert("Something went wrong. Please try again.")
        console.error(data)
      }
    } catch (error) {
      console.error(error)
      alert("Something went wrong. Please try again.")
    }
  }

  // Pick a level and jump down to the sign-up form
  const chooseLevel = (name) => {
    setSelectedLevel(name)
    document.getElementById("sponsor-signup")?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <main className="page">
      <Header />

      <section className="pageHero">
        <div className="pageHeroContent">
          <span className="eyebrow">Ammoknights Robotics</span>

          <h1>
            Help Us Build
            <span className="accent"> The Future.</span>
          </h1>

          <p className="lead">
            Your support gives local students the opportunity to build robots,
            develop real-world skills, compete at the highest level, and
            discover a future in STEM.
          </p>

          <div className="buttonRow">
            <a href="#sponsorship-levels" className="btn">Choose a Level</a>
            <Link to="/sponsors/why-become" className="btn secondary">See Your Impact</Link>
          </div>

          <div className="statRow">
            <div className="stat">
              <strong>$6,300+</strong>
              <span>Annual registration</span>
            </div>

            <div className="stat">
              <strong>$3,000+</strong>
              <span>Registration per extra regional</span>
            </div>

            <div className="stat">
              <strong>~$5,000</strong>
              <span>Base robot parts</span>
            </div>

            <div className="stat">
              <strong>$0</strong>
              <span>Student cost goal</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="sponsorship-levels">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">Sponsorship opportunities</span>
            <h2>Choose Your Level</h2>
            <p>
              Every sponsor helps us keep robotics free and accessible to local
              youth. Higher sponsorship levels provide additional recognition
              and opportunities to connect with our team.
            </p>
          </div>

          <div className="grid cols-3">
            <article className="card hover tierCard">
              <div className="tierCardTop">
                <span className="tierIcon">♞</span>
                <h3>Custom Donation</h3>
                <strong>Any Amount</strong>
                <p>
                  Every contribution helps! Support our team with a
                  smaller cash donation or an item donation.
                </p>
              </div>

              <ul className="checkList">
                <li>Donate any amount of money</li>
                <li>Donate equipment, materials, or other items</li>
                <li>Every contribution makes a difference</li>
              </ul>

              <button type="button" className="btn secondary full" onClick={() => chooseLevel("Custom")}>
                Make a Donation
              </button>
            </article>

            {sponsorshipLevels.map((level) => (
              <article
                key={level.id}
                className={`card hover tierCard${level.featured || level.isTitle ? " featured" : ""}${level.isTitle ? " wide" : ""}`}
              >
                {level.featured && <span className="badge">Featured</span>}
                {level.isTitle && <span className="badge">One per season</span>}

                <div className="tierCardTop">
                  <span className="tierIcon">{level.isTitle ? "👑" : "♞"}</span>
                  <h3>{level.name}</h3>
                  <strong>{tierRange(level)}</strong>
                  <p>{level.description}</p>
                </div>

                <ul className="checkList">
                  {level.benefits.map((benefit, index) => (
                    <li key={index}>{benefit}</li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={`btn full${level.featured || level.isTitle ? "" : " secondary"}`}
                  onClick={() => chooseLevel(level.name)}
                >
                  Choose {level.name}
                </button>
              </article>
            ))}
          </div>

          {/* The robot visit (Royal and up) means hauling the robot, so it has a range limit */}
          {sponsorshipLevels.length > 0 && (
            <p className="formNote robotVisitNote">
              Robot visits (Royal and Title Sponsor) are for businesses within about 1½ hours'
              drive of our home base in Idaho Falls.
            </p>
          )}

          {failed && (
            <p className="formNote">
              Sponsorship levels couldn't be loaded right now. Choose "Make a Donation" or
              email us and we'll tell you about them.
            </p>
          )}
        </div>
      </section>

      <section className="section alt" id="sponsor-signup">
        <div className="container split top">
          <div className="sponsorSteps">
            <div className="sectionHeading left">
              <span className="eyebrow">Become a sponsor</span>
              <h2>Join the Team.</h2>
              <p>
                Becoming a sponsor takes two quick steps:
              </p>
            </div>

            <ol className="stepList">
              <li>
                <strong>Tell us about your business.</strong>
                <span>
                  Fill out the form so we can put your business on our website and thank
                  you properly. It doesn't charge you anything.
                </span>
              </li>
              <li>
                <strong>Send your gift</strong>
                <span>by mailed check or Venmo, whichever is easiest.</span>
              </li>
            </ol>

            <div className="card payByCheck" id="how-to-pay">
              <span className="eyebrow">How to pay</span>

              <dl className="payDetails">
                <div>
                  <dt>Mail a check payable to</dt>
                  <dd><strong>{PAYEE}</strong></dd>
                </div>
                <div>
                  <dt>Mail to</dt>
                  <dd>
                    {mailingAddress ? (
                      <>
                        <address>
                          {[PAYEE, ...mailingAddress.lines].map((line) => <span key={line}>{line}</span>)}
                        </address>
                        {/* e.g. "(Head mentor's address)", so sponsors know why it's a house */}
                        {mailingAddress.locationName && (
                          <span className="addressNote">({mailingAddress.locationName})</span>
                        )}
                      </>
                    ) : mailingAddress === false ? (
                      <span>Email <a href={`mailto:${TEAM_EMAIL}`}>{TEAM_EMAIL}</a> for our mailing address.</span>
                    ) : (
                      <span>Loading...</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>In the memo line</dt>
                  <dd>"Ammoknights Team 1566" and your sponsorship level</dd>
                </div>
                <div>
                  <dt>Or pay with Venmo</dt>
                  <dd>
                    <a className="btn venmoButton" href={VENMO_URL} target="_blank" rel="noopener noreferrer">
                      Pay {VENMO_HANDLE} on Venmo
                    </a>
                  </dd>
                </div>
              </dl>

              <p className="smallPrint">
                Questions? Email <a className="textLink" href={`mailto:${TEAM_EMAIL}`}>{TEAM_EMAIL}</a>.
                Donations are made through the <strong>Rocky Mountain Robotics Coalition</strong>,
                a 501(c)(3) organization. We are also on the Schwab Donor Advised Fund (DAF).
              </p>
            </div>
          </div>

          <form className="card form" onSubmit={handleSubmit}>
            <div>
              <span className="eyebrow">Sponsorship offer</span>
              <h3>Tell Us About Your Business</h3>
            </div>

            <div className="formRow">
              <label>
                Business Name
                <input type="text" name="businessName" placeholder="Your business" required />
              </label>

              <label>
                Contact Name
                <input type="text" name="contactName" placeholder="Your name" required />
              </label>
            </div>

            <div className="formRow">
              <label>
                Email
                <input type="email" name="email" placeholder="you@business.com" required />
              </label>

              <label>
                Phone
                <input type="tel" name="phone" placeholder="(208) 555-5555" />
              </label>
            </div>

            <label>
              Sponsorship Level
              <select
                name="level"
                value={selectedLevel}
                onChange={(event) => setSelectedLevel(event.target.value)}
                required
              >
                <option value="">Select a sponsorship level</option>

                <option value="Custom">Custom — (Any amount)</option>

                {sponsorshipLevels.map((level) => (
                  <option value={level.name} key={level.name}>
                    {level.name} — {tierRange(level)}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Business Website
              <input type="url" name="website" placeholder="https://yourbusiness.com" />
            </label>

            <label>
              Message
              <textarea name="message" rows="5" placeholder="Tell us anything you'd like us to know..." />
            </label>

            <button type="submit" className="btn full">
              Submit Sponsorship Offer →
            </button>

            <p className="formNote">
              Submitting this form doesn't charge you anything. We use it to add your
              business to our website. Then just mail a check or pay with Venmo
              (see <a className="textLink" href="#how-to-pay">How to pay</a>). All donations are tax
              deductible through the Rocky Mountain Robotics Coalition, a 501(c)(3) organization.
            </p>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default BecomeSponsor
