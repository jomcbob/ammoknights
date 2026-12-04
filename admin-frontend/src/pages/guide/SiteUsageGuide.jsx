import { Link } from "react-router-dom"
import { GuidePage, GuideSection, SimpleTable, Callout } from "../../components/Guide"
import useTiers from "../../hooks/useTiers"

const SITE = "https://ammoknights.pages.dev"

const SiteLink = ({ path, children }) => (
  <a href={`${SITE}${path}`} target="_blank" rel="noreferrer">{children}</a>
)

// "Squire, Knight, Baron, Royal and Title Sponsor" from the live tier settings, highest last
const tierNames = (tiers, setting) => {
  const names = tiers.filter((tier) => tier[setting]).map((tier) => tier.name)
  if (names.length === 0) return "none right now"
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
}

const SiteUsageGuide = () => {
  const tiers = useTiers()

  return (
  <GuidePage
    eyebrow="Home · Site Usage"
    title="Using the admin panel"
    intro="What each page of this panel does, and exactly what changes on the public website when you use it."
  >
    <GuideSection title="At a glance">
      <SimpleTable
        headers={["Admin page", "Changes this on the public website"]}
        rows={[
          [<Link to="/sections/hero">Edit Sections → Hero</Link>, <>The video (and its poster image) at the very top of the <SiteLink path="/">home page</SiteLink>.</>],
          [<Link to="/sections/view">Edit Sections → View / Add Section</Link>, <>The photo-and-text sections on the <SiteLink path="/">home page</SiteLink>, and their order.</>],
          [<Link to="/sponsors/view">Sponsorship → View / Add Sponsor</Link>, <>The <SiteLink path="/sponsors/view">View Sponsors</SiteLink> page, and the sponsor logo carousel on the home page and <SiteLink path="/sponsors/why-become">Our Impact</SiteLink> page.</>],
          [<Link to="/sponsors/tiers">Sponsorship → Tiers</Link>, <>The sponsorship levels, prices and benefits on <SiteLink path="/sponsors/become">Become a Sponsor</SiteLink>, how sponsors are grouped on <SiteLink path="/sponsors/view">View Sponsors</SiteLink>, and who's in the logo carousel.</>],
          [<Link to="/mentors/view">People → View / Add Mentor</Link>, <>"Meet Our Mentors" on the <SiteLink path="/">home page</SiteLink>, and the mentor count on <SiteLink path="/sponsors/why-become">Our Impact</SiteLink>.</>],
          [<Link to="/people/students">People → Students</Link>, <>The student count on <SiteLink path="/sponsors/why-become">Our Impact</SiteLink>.</>],
        ]}
      />
      <Callout>
        Changes go live as soon as you save. Anyone already on the website sees them after
        refreshing the page.
      </Callout>
    </GuideSection>

    <GuideSection title="Logging in and out">
      <ul>
        <li>Log in with the team's admin password. There are no individual accounts.</li>
        <li>You stay logged in for 12 hours, then you'll be asked for the password again.</li>
        <li>After 10 wrong passwords, logins are blocked for about 15 minutes.</li>
        <li>Always <strong>Log Out</strong> (bottom of the sidebar) on a shared or school computer.</li>
      </ul>
    </GuideSection>

    <GuideSection title="Edit Sections → Hero">
      <p>The full-width video at the top of the home page, behind the big "AMMOKNIGHTS" title.</p>
      <ul>
        <li><strong>Video:</strong> drag a video file onto the box, or click to choose one. MP4 works best. The limit is 100MB, but a short clip (10–30 seconds) under 20MB loads much faster for visitors.</li>
        <li><strong>…or use a video link:</strong> paste a link to a video that's already online (it must start with https://) instead of uploading.</li>
        <li><strong>Poster image (optional):</strong> shown while the video loads, and on devices that don't autoplay video. A still from the video works well.</li>
        <li>Click <strong>Save Hero</strong>. The old video is deleted from Cloudinary automatically.</li>
      </ul>
      <Callout>
        The video plays muted and on a loop, so choose something that looks good without sound.
        The title is shown on top of it, so avoid video with text in the middle.
      </Callout>
    </GuideSection>

    <GuideSection title="Edit Sections → View Sections and Add Section">
      <p>
        The home page has a series of sections under the hero, each with a title, some text and
        an optional photo. The photo switches sides (left, right, left...) automatically.
      </p>
      <h3>On View Sections you can</h3>
      <ul>
        <li><strong>Move up / down:</strong> change the order they appear on the home page.</li>
        <li><strong>Hide / Show:</strong> take a section off the website without deleting it. Great for seasonal content.</li>
        <li><strong>Edit:</strong> change the title, text or photo.</li>
        <li><strong>Delete:</strong> remove it for good (the photo is deleted from Cloudinary too).</li>
      </ul>
      <h3>When adding or editing a section</h3>
      <ul>
        <li><strong>Text:</strong> leave a blank line between paragraphs.</li>
        <li><strong>Photo:</strong> up to 25MB. Landscape photos look best.</li>
        <li><strong>Photo description:</strong> a short description, like "Students wiring the robot in the pit." Screen readers read it out for visitors who can't see the image.</li>
        <li><strong>On the website:</strong> choose <em>Hidden</em> to save the section without showing it yet.</li>
      </ul>
    </GuideSection>

    <GuideSection title="Sponsorship → View Sponsors, Add Sponsor">
      <p>
        Full details are in the <Link to="/home/sponsorship">Sponsorship guide</Link>. What matters for the website:
      </p>
      <ul>
        <li>
          Sponsors appear on the public <SiteLink path="/sponsors/view">View Sponsors</SiteLink> page
          under their tier, if that tier is set to be listed
          {tiers && <> (right now: {tierNames(tiers, "listedOnSite")})</>}.
        </li>
        <li>
          Sponsors in tiers set to show in the carousel
          {tiers && <> (right now: {tierNames(tiers, "inCarousel")})</>} also get their logo in the
          scrolling sponsor carousel on the home page and Our Impact page.
        </li>
        <li>Only one sponsor can be in the top tier: whoever reached its amount first. Others who give that much are shown one tier down.</li>
        <li>Tiers are worked out from the donations you record, so add a donation for the sponsor to show up.</li>
        <li>The <strong>logo</strong> is shown on a colored background, and clicking it opens the sponsor's <strong>website</strong>. Use a logo with a transparent background (PNG or SVG) if you can.</li>
        <li>Sponsor emails, notes and individual donations are <strong>never</strong> shown on the website.</li>
      </ul>
    </GuideSection>

    <GuideSection title="Sponsorship → Tiers">
      <Callout tone="warning">
        <strong>Never change the tiers without talking to the whole team first.</strong> They need
        to stay consistent so sponsors can trust us. Fixing a typo is fine. Changing amounts,
        names or benefits is a team decision. Every save asks you to confirm the team agreed.
      </Callout>
      <p>
        The sponsorship levels on the public <SiteLink path="/sponsors/become">Become a Sponsor</SiteLink> page.
        Each tier has its own card and Save button, and shows its price range and how many
        sponsors are in it right now. You can change:
      </p>
      <ul>
        <li><strong>Name</strong> and <strong>color</strong>: shown on the Become a Sponsor and Sponsors pages. If you rename a tier, also update any benefits that mention it (e.g. "Everything included with Knight").</li>
        <li><strong>Minimum:</strong> how much a sponsor must give in 12 months to reach the tier. Each tier ends just below the next one's minimum. Changing it moves sponsors between tiers straight away, so you'll be asked to confirm.</li>
        <li><strong>Short description</strong> and <strong>benefits</strong> (one per line): the text on the tier's card on Become a Sponsor.</li>
        <li><strong>List on the Sponsors page</strong>, <strong>show in the carousel</strong> and <strong>Featured</strong>: where this tier's sponsors appear, and whether its card gets a "Featured" badge.</li>
      </ul>
      <p>
        Tiers can be edited but not added or removed. The top tier always has only one sponsor
        (whoever reached it first), and that rule can't be changed here.
      </p>
    </GuideSection>

    <GuideSection title="People → View Mentors, Add Mentor">
      <ul>
        <li><strong>Status:</strong> only <em>current</em> mentors appear on the website. When a mentor leaves, set them to <em>past</em> instead of deleting them, so the team keeps a record.</li>
        <li><strong>Year they started:</strong> the website works out "X years with the team" from this, so it updates every year by itself. Mentors are shown longest-serving first.</li>
        <li><strong>Bio:</strong> a few sentences about the mentor, shown under their photo.</li>
        <li><strong>Photo:</strong> up to 25MB. A clear, well-lit photo works best.</li>
      </ul>
      <p>The number of current mentors is also counted automatically for the Our Impact page.</p>
    </GuideSection>

    <GuideSection title="People → Students">
      <p>
        Type the number of students on the team and click <strong>Save</strong>. It's shown on the
        Our Impact page. Update it at the start of each season.
      </p>
      <Callout>
        Only the number is stored, never student names or photos, to protect students' privacy.
      </Callout>
    </GuideSection>

    <GuideSection title="What can't be changed here">
      <p>
        Some parts of the website are written directly into the code, so a developer needs to
        change them (see the <Link to="/home/site-dev">Site Dev guide</Link>):
      </p>
      <ul>
        <li>The About page and its timeline.</li>
        <li>Most text on the Our Impact page (costs, videos, outreach and so on), except the student and mentor counts.</li>
        <li>The Contact page, the team email address, the menu, the footer and the 3D robot viewer.</li>
        <li>The site's colors and fonts.</li>
      </ul>
    </GuideSection>
  </GuidePage>
  )
}

export default SiteUsageGuide
