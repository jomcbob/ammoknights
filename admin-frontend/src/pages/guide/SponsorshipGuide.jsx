import { Link } from "react-router-dom"
import { GuidePage, GuideSection, SimpleTable, Callout } from "../../components/Guide"
import useTiers from "../../hooks/useTiers"
import { money, tierRange } from "../../utils/donations"

// Where a tier's sponsors show up on the public website
const publicSpot = (tier) => {
  if (!tier.listedOnSite && !tier.inCarousel) return "Not listed (thanked privately)"
  return [tier.listedOnSite && "Sponsors page", tier.inCarousel && "logo carousel"].filter(Boolean).join(" + ")
}

const SponsorshipGuide = () => {
  // Highest first
  const loaded = useTiers()
  const tiers = loaded && [...loaded].reverse()
  const top = tiers?.[0]
  const second = tiers?.[1]

  return (
  <GuidePage
    eyebrow="Home · Sponsorship"
    title="How sponsorship tracking works"
    intro="Every sponsor, every gift and every conversation in one place, so nothing gets lost when team members change."
  >
    <GuideSection title="Why we track sponsors here">
      <ul>
        <li><strong>One record for each sponsor:</strong> contact details, logo, every donation and private notes, all on one page.</li>
        <li><strong>A history that lasts:</strong> new team members can see who has supported us, how much and when, without relying on old emails or memory.</li>
        <li><strong>The website stays up to date by itself:</strong> sponsors' tiers and logos on the public site are worked out from the donations recorded here.</li>
        <li><strong>Easy thank-yous and paperwork:</strong> export a spreadsheet of donations for thank-you letters, tax records and reports.</li>
      </ul>
    </GuideSection>

    <GuideSection title="Sponsors, donations and notes">
      <h3>Sponsor</h3>
      <p>
        The business or person: name, email, logo and website. The email and notes are
        private. The public website only ever sees the name, logo, website link and donation totals.
      </p>
      <h3>Donations</h3>
      <p>
        Each gift is recorded separately, so a sponsor who gives every year builds up a
        history. A donation has:
      </p>
      <ul>
        <li><strong>Amount</strong> in whole dollars.</li>
        <li><strong>Type:</strong> <em>Cash</em> for money, or <em>Service</em> for donated goods or work (e.g. machining, parts, food). For a service, enter its estimated value.</li>
        <li>
          <strong>Date</strong> it was given. Only donations from the <strong>last 12 months</strong> count
          toward the sponsor's tier, so the date decides whether this donation counts. For example, with
          today's tiers a $1,000 donation from 8 months ago makes the sponsor a Knight. Once it's more than
          12 months old, it no longer counts. If they haven't given again in the last 12 months, they have no tier and drop off the public Sponsors page.
          The donation still stays in their history and lifetime value.
        </li>
        <li><strong>Details</strong> (optional), e.g. "CNC machining for 2027 robot" or a check number.</li>
      </ul>
      <p>
        The sponsor's page shows their <strong>current tier</strong> and how much they gave in the last
        12 months at the top, and adds every donation up as the <strong>Lifetime value</strong> in the
        Donation History.
      </p>
      <h3>Notes</h3>
      <p>
        Private notes about the sponsor: who you talked to, what they're interested in,
        when to follow up, what they asked for in return. Notes are dated and can be
        edited or deleted. They're never shown on the public website.
      </p>
    </GuideSection>

    <GuideSection title="Sponsor tiers">
      <p>
        A sponsor's tier is based on how much they gave in the <strong>last 12 months</strong>,
        added up across all their donations. It's worked out automatically, so you never set it by hand.
        If a sponsor hasn't given anything in the last 12 months, they have no tier and are taken off the public website until they give again.
      </p>
      <p>These are the tiers right now:</p>
      {tiers ? (
        <SimpleTable
          headers={["Tier", "Given in the last 12 months", "On the public website"]}
          rows={tiers.map((tier) => [
            <strong>{tier.name}</strong>,
            tierRange(tier),
            publicSpot(tier),
          ])}
        />
      ) : (
        <p className="mutedText">Loading tiers...</p>
      )}
      {top && (
        <>
          <h3>There's only one {top.name}</h3>
          <p>
            If more than one sponsor has given {money(top.minAmount)} or more in the last 12 months,
            the one who <strong>reached {money(top.minAmount)} first</strong> is the {top.name}.
            The others are listed as <strong>{second?.name ?? "the next tier"}</strong>. If the {top.name}'s
            donations pass 12 months old and they haven't given again, the next sponsor in line takes
            the spot automatically.
          </p>
        </>
      )}
      <h3>Changing the tiers</h3>
      <Callout tone="warning">
        <strong>Never change the tiers without talking to the whole team first.</strong> Sponsors
        choose what to give based on these amounts and benefits, so they need to stay consistent
        for sponsors to trust us. Agree on any change as a team, make it between seasons, honor
        what current sponsors were promised, and tell affected sponsors before it goes live.
      </Callout>
      <p>
        Everything about a tier is edited in <Link to="/sponsors/tiers">Sponsorship → Tiers</Link>: its
        name, minimum amount, color, description and benefits (shown on the public Become a Sponsor
        page), and whether its sponsors are listed on the Sponsors page or shown in the logo carousel.
        The table above always shows the current settings.
      </p>
      <Callout tone="warning">
        Changing a tier's minimum amount moves sponsors between tiers on the website straight away.
        Tiers can't be added or deleted, and the "only one top-tier sponsor" rule always applies.
      </Callout>
    </GuideSection>

    <GuideSection title="Finding sponsors: View Sponsors">
      <p>
        <Link to="/sponsors/view">View Sponsors</Link> shows a table of sponsors with totals
        at the top for the chosen time period. You can narrow it down with:
      </p>
      <ul>
        <li><strong>Time period:</strong> last 12 or 24 months, this year, last year or all time. Totals only count donations in that period.</li>
        <li><strong>Sort:</strong> by most recent or oldest donation, total given, or name.</li>
        <li><strong>Type:</strong> only cash or only service donations.</li>
        <li><strong>Current tier:</strong> e.g. only Knights.</li>
        <li><strong>Search:</strong> by sponsor name or email.</li>
      </ul>
      <p>
        Your filters are saved in the page address, so you can bookmark a view (e.g. "Last
        year, cash only") or send the link to another admin. <strong>Reset filters</strong> puts everything back.
      </p>
      <h3>Exporting a spreadsheet</h3>
      <p>
        The <strong>Export CSV</strong> button saves a file (opens in Excel or Google Sheets) of what's
        currently shown, with <strong>one row per donation</strong>: sponsor, email, date,
        amount, type, details, current tier and website. Use it for thank-you letters,
        donation receipts and end-of-year reports.
      </p>
    </GuideSection>

    <GuideSection title="A typical workflow">
      <ol>
        <li>A business fills in the <strong>Become a Sponsor</strong> form on the website, and the team gets an email.</li>
        <li>Someone contacts them. Write a <strong>note</strong> on the sponsor's page about the conversation.</li>
        <li>When the gift arrives, <Link to="/sponsors/add">add the sponsor</Link> (if they're new) with their logo, then <strong>add a donation</strong> on their page.</li>
        <li>The website updates by itself: they appear in their tier on the Sponsors page (and in the logo carousel, for tiers set to show there).</li>
        <li>At the end of the season, export the CSV to send thank-yous and keep records.</li>
        <li>About a year later, check <strong>View Sponsors</strong> sorted by oldest donation to see who to ask to renew.</li>
      </ol>
      <Callout tone="warning">
        Deleting a sponsor also deletes all of their donations and notes, and it can't be undone.
        To correct a mistake, edit or delete the single donation instead.
      </Callout>
    </GuideSection>
  </GuidePage>
  )
}

export default SponsorshipGuide
