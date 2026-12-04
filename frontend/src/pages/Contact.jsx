import Header from "../components/Header"
import { Link } from "react-router"

export default function Contact() {

  const handleSubmit = async (event) => {
    event.preventDefault()

    const form = event.target
    const formData = new FormData(form)

    formData.append("access_key", "476545c3-a6e2-458b-ad0a-8ebd58e90b56")

    formData.append(
      "subject",
      `Message From Website Contact Form`
    )

    formData.append("from_name", "Ammoknights Contact Form")

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        alert("Thank you! Your message has been submitted.")
        form.reset()
      } else {
        alert("Something went wrong. Please try again.")
        console.error(data)
      }
    } catch (error) {
      console.error(error)
      alert("Something went wrong. Please try again.")
    }
  }

  return (
    <main className="page">
      <Header />

      <section className="section pageTop">
        <div className="container">
          <div className="pageIntro">
            <span className="eyebrow">Contact</span>
            <h1>Get in Touch</h1>
            <p>
              Questions about joining, sponsoring, or mentoring? Send us a message
              and someone from the team will get back to you.
            </p>
          </div>

          <div className="contactLayout">
            <div className="card featured">
              <div className="sectionHeading left contactFormHeading">
                <span className="eyebrow">Send a message</span>
                <h2>How can we help?</h2>
              </div>

              <form className="form" onSubmit={handleSubmit}>
                <div className="formRow">
                  <label>
                    Name
                    <input type="text" name="name" placeholder="Your name" required />
                  </label>

                  <label>
                    Email
                    <input type="email" name="email" placeholder="you@example.com" required />
                  </label>
                </div>

                <label>
                  What are you contacting us about?
                  <select name="topic" required>
                    <option value="">Select an option</option>
                    <option value="Joining">Joining the Team</option>
                    <option value="Sponsorship">Sponsorship</option>
                    <option value="Mentoring">Mentoring</option>
                    <option value="General">General Question</option>
                  </select>
                </label>

                <label>
                  Message
                  <textarea
                    name="message"
                    rows="7"
                    placeholder="Tell us what's on your mind..."
                    required
                  />
                </label>

                <button type="submit" className="btn full">
                  Send Message →
                </button>
              </form>
            </div>

            <aside className="contactDetails">
              <div className="card">
                <span className="eyebrow">Email</span>
                <h3 className="contactEmail">First1566Ammoknights@gmail.com</h3>
                <p>Prefer email? You can contact the team directly.</p>
                <a className="textLink" href="mailto:First1566Ammoknights@gmail.com">
                  Email us →
                </a>
              </div>

              <div className="card">
                <span className="eyebrow">Join the team</span>
                <h3>Become an Ammoknight.</h3>
                <p>
                  If you're 14–18 and interested in STEM, engineering,
                  programming, design, media, or outreach, we'd love to
                  hear from you.
                </p>
                <Link className="textLink" to="/about">
                  Learn About the Team →
                </Link>
              </div>

              <div className="card">
                <span className="eyebrow">Sponsorship</span>
                <h3>Support the Ammoknights.</h3>
                <p>
                  Help give students the resources and opportunities to
                  build, compete, and grow.
                </p>
                <Link className="textLink" to="/sponsors/become">
                  Become a Sponsor →
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  )
}
