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
      <p>
        Every tier change is saved in <Link to="/history?area=tier">History</Link>: when it happened,
        what it was before and after, and which sponsors moved tier because of it. If a change was a
        mistake, click <strong>Put back</strong> on it to restore the old values (after checking with
        the team). Each tier card also has a History link for just that tier, and each sponsor's page
        has a History button showing changes to that sponsor, their donations and notes.
      </p>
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

    <GuideSection title="How sponsors pay">
      <p>
        The website's <a href="https://ammoknights.pages.dev/sponsors/become" target="_blank" rel="noreferrer">Become a Sponsor</a> page
        asks sponsors for two quick steps:
      </p>
      <ol>
        <li><strong>Fill out the form</strong> (business name, contact, email, level). The team gets an email. We use it to put their business on the website.</li>
        <li><strong>Pay</strong> by mailed check or Venmo. The details are right next to the form:</li>
      </ol>
      <SimpleTable
        headers={["Way to pay", "Details"]}
        rows={[
          ["Check", <>Payable to Rocky Mountain Robotics Coalition Inc, mailed to the address in <Link to="/sponsors/mailing-address">Sponsorship → Mailing Address</Link> (currently the head mentor's house). Sponsors are asked to write "Ammoknights Team 1566" and their level in the memo line.</>],
          ["Venmo", "@Team1566 (account.venmo.com/u/Team1566)."],
          ["Donor advised fund", "The team is also on the Schwab Donor Advised Fund (DAF)."],
          ["Invoice", "If a business needs an invoice first, make one below and email it to them."],
        ]}
      />
      <ul>
        <li><strong>If the team's mailing address changes,</strong> update it in <Link to="/sponsors/mailing-address">Sponsorship → Mailing Address</Link>. The website and every invoice PDF use it, so there's nothing else to change. The "Location name" (whose address it is) is shown faded under the address on Become a Sponsor so sponsors know why it's a house. Use the optional <strong>C/O</strong> ("care of") line if the mail should go to a person or building on the coalition's behalf.</li>
        <li><strong>When a payment arrives:</strong> if there's an invoice, click <strong>Mark paid</strong> on it. Otherwise add a donation on the sponsor's page (adding the sponsor first if they're new). Then email them a thank-you and receipt for their tax records, and ask for their logo if you don't have it.</li>
        <li><strong>Venmo:</strong> if @Team1566 is a personal account rather than a Venmo charity profile, those gifts aren't automatically receipted by the nonprofit, so be sure to send the receipt yourself.</li>
        <li><strong>Paying online by card</strong> (through Givebutter) is planned but waiting on the coalition's approval.</li>
      </ul>
      <h3>The nonprofit's details</h3>
      <p>
        Gifts go to the team's 501(c)(3), <strong>Rocky Mountain Robotics Coalition Inc</strong>, EIN <strong>26-3187521</strong>.
        Businesses sometimes ask for these, or for a <strong>W-9</strong>: a one-page IRS form with the coalition's
        legal name, address, EIN and tax-exempt status, signed by someone authorized for the coalition. Fill it out
        once (free from irs.gov), save it as a PDF, and attach it when a business asks or with invoices.
        It's not a donation receipt, and it isn't filed with the IRS.
      </p>
      <Callout>
        The payment details on the website are in <code>frontend/src/data/sponsorPayments.js</code>, and the
        details printed on invoices are in <code>admin-frontend/src/utils/org.js</code>. If the address or
        payee ever changes, update both.
      </Callout>
    </GuideSection>

    <GuideSection title="Invoices">
      <p>
        Some businesses need an invoice before they can pay. Make one in{" "}
        <Link to="/sponsors/invoices/new">Sponsorship → Create Invoice</Link> (or with the{" "}
        <strong>Create Invoice</strong> button on a sponsor's page):
      </p>
      <ul>
        <li>Pick the sponsor, or leave it as <em>New business</em> and type their details. Choosing a sponsorship level fills in its amount and the description.</li>
        <li>The preview shows exactly what the PDF will look like. <strong>Save &amp; Download PDF</strong> gives it the next number (INV-2026-001, INV-2026-002, ...) and downloads it.</li>
        <li>On the invoice's page, <strong>Email…</strong> opens a ready-written email. Attach the PDF you downloaded and send it from the team account.</li>
        <li>When the payment arrives, click <strong>Mark paid</strong>. That adds the donation to the sponsor (creating the sponsor if they're new), so their tier and the website update. Clicked it by mistake? <strong>Undo payment</strong> removes the donation again.</li>
        <li>Made one in error? <strong>Void</strong> cancels it. Voided invoices stay in the list and their numbers are never reused, so the paperwork stays tidy.</li>
      </ul>
      <p>
        <Link to="/sponsors/invoices">Invoices</Link> shows how much is still owed, and anything past its due date is marked <strong>Overdue</strong>.
        If a sponsor asks for an invoice (by email or in the sponsor form's message), make it here.
      </p>
      <Callout>
        Invoices include the coalition's legal name, mailing address and EIN, so businesses have what they need for their records.
        These are set in <code>admin-frontend/src/utils/org.js</code> if they ever change.
      </Callout>
    </GuideSection>

    <GuideSection title="A typical workflow">
      <ol>
        <li>A business fills in the <strong>Become a Sponsor</strong> form on the website, and the team gets an email.</li>
        <li>Someone contacts them. Write a <strong>note</strong> on the sponsor's page about the conversation. If they need an invoice, <Link to="/sponsors/invoices/new">create one</Link> and email it.</li>
        <li>
          When the check or Venmo arrives, record it. If you sent them an invoice, click <strong>Mark paid</strong> on
          it (that adds the sponsor too, if they're new). If not, <Link to="/sponsors/add">add the sponsor</Link> if
          they're new, then <strong>add a donation</strong> on their page. Then add their logo, and send them a
          thank-you and a receipt.
        </li>
        <li>The website updates by itself: they appear in their tier on the Sponsors page (and in the logo carousel, for tiers set to show there).</li>
        <li>At the end of the season, export the CSV to send thank-yous and keep records.</li>
        <li>About a year later, check <strong>View Sponsors</strong> sorted by oldest donation to see who to ask to renew.</li>
      </ol>
      <Callout>
        Expecting a form email (from the website's forms) that hasn't arrived? Check the Gmail
        <strong> Spam</strong> folder just in case, and the Spam tab in the Web3Forms dashboard:
        messages its own filter catches never reach the inbox.
      </Callout>
      <Callout tone="warning">
        Deleting a sponsor also deletes all of their donations and notes, and it can't be undone.
        To correct a mistake, edit or delete the single donation instead.
      </Callout>
    </GuideSection>
  </GuidePage>
  )
}

export default SponsorshipGuide
