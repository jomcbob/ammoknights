import { Link } from "react-router-dom"
import { GuidePage, GuideSection, Callout } from "../../components/Guide"

const GUIDES = [
  {
    to: "/home/site-usage",
    title: "Site Usage",
    text: "How to use each page of this admin panel, and exactly what changes on the public website when you do.",
  },
  {
    to: "/home/sponsorship",
    title: "Sponsorship",
    text: "How sponsors, donations, tiers and notes are tracked, and how to find and export them.",
  },
  {
    to: "/home/site-dev",
    title: "Site Dev",
    text: "How this panel and the public website were built, what tools they use and why, and how to work on them.",
  },
]

const HomeOverview = () => (
  <GuidePage
    eyebrow="Home"
    title="Welcome to the Ammoknights admin panel"
    intro="This panel is where the team updates the public website and keeps track of sponsors, without touching any code."
  >
    <div className="guideCards">
      {GUIDES.map((guide) => (
        <Link key={guide.to} to={guide.to} className="guideCard">
          <h2>{guide.title}</h2>
          <p>{guide.text}</p>
          <span>Read guide →</span>
        </Link>
      ))}
    </div>

    <GuideSection title="Getting around">
      <ul>
        <li>
          Use the <strong>sidebar</strong> on the left. Click a heading (Home, Edit Sections,
          Sponsorship, People, Robots) to open it, then pick a page. <strong>History</strong> is at the bottom of the sidebar, just above Log Out.
        </li>
        <li>
          The button at the top right of the sidebar hides it, to give you more room. The team logo
          stays in the top-left corner: click it to bring the sidebar back. While the sidebar is
          open, clicking the logo takes you to this Home page.
        </li>
        <li>
          <strong>Log Out</strong> is at the bottom of the sidebar. You're logged out
          automatically after 12 hours.
        </li>
      </ul>
    </GuideSection>

    <GuideSection title="What you can do here">
      <ul>
        <li><strong>Edit Sections:</strong> change the home page video and the photo-and-text sections under it.</li>
        <li><strong>Sponsorship:</strong> add sponsors, record their donations, keep private notes, export a list, make invoices (as PDFs) and track which are paid, and set the sponsorship tiers (prices, benefits, colors).</li>
        <li><strong>History:</strong> see every change made here, when it happened, and what it was before. Tier changes can be put back with one click.</li>
        <li><strong>Robots:</strong> add each season's robot with its own page on the website: write-up, highlights, photo gallery, CAD links and an optional 3D model.</li>
        <li><strong>People:</strong> add and update mentors, and set the number of students on the team (only the number is stored, never names).</li>
      </ul>
      <p>
        Changes save to the database straight away and show on the public website
        the next time someone loads the page. There's nothing to publish.
      </p>
    </GuideSection>

    <GuideSection title="Good to know">
      <Callout>
        The <strong>public website</strong> is <a href="https://ammoknights.pages.dev" target="_blank" rel="noreferrer">ammoknights.pages.dev</a>.
        Open it in another tab to check your changes.
      </Callout>
      <Callout>
        <strong>How sponsors pay:</strong> by mailed check (payable to Rocky Mountain Robotics
        Coalition Inc, sent to the address in Sponsorship → Mailing Address) or by Venmo (@Team1566). It's all
        explained on the website's Become a Sponsor page. See the{" "}
        <Link to="/home/sponsorship">Sponsorship guide</Link> for what to do when a payment arrives.
      </Callout>
      <Callout tone="warning">
        Deleting a sponsor, mentor or section can't be undone. If you're unsure,
        use <strong>Hide</strong> (sections) or mark a mentor as a past mentor instead.
        Sponsor tiers can be edited but not deleted, and should never be changed without the
        whole team agreeing first.
      </Callout>
    </GuideSection>
  </GuidePage>
)

export default HomeOverview
