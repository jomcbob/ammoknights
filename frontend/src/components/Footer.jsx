import { Link } from "react-router"

const Footer = () => {
  return (
    <footer className="section blue siteFooter">
      <div className="container">
        <span className="eyebrow">Ammoknights Robotics</span>
        <h2>Build Something That Lasts.</h2>

        <p>
          Help us build the engineers, leaders, and problem solvers of tomorrow.
          Interested in joining the team or supporting our mission?
        </p>

        <div className="buttonRow center">
          <Link className="btn" to="/sponsors/become">Become a Sponsor</Link>
          <Link className="btn secondary" to="/contact">Contact Us</Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
