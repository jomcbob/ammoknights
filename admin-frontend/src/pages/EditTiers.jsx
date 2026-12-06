import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getSponsors, getTiers } from "../api_calls/get"
import { updateTier } from "../api_calls/patch"
import { money, tierRange } from "../utils/donations"

// The fields an admin can edit, as they appear in the form
const toForm = (tier) => ({
  name: tier.name,
  minAmount: String(tier.minAmount),
  color: tier.color,
  description: tier.description,
  // One benefit per line in the text box
  benefits: tier.benefits.join("\n"),
  featured: tier.featured,
  listedOnSite: tier.listedOnSite,
  inCarousel: tier.inCarousel,
})

const fromForm = (form) => ({
  ...form,
  minAmount: Number(form.minAmount),
  benefits: form.benefits.split("\n").map((line) => line.trim()).filter(Boolean),
})

const TierEditor = ({ tier, sponsorCount, onSaved }) => {
  const [form, setForm] = useState(() => toForm(tier))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [status, setStatus] = useState("")

  const changed = JSON.stringify(form) !== JSON.stringify(toForm(tier))
  const amountChanged = form.minAmount !== String(tier.minAmount)

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setStatus("")
  }

  const save = async (event) => {
    event.preventDefault()

    const ok = window.confirm(
      `Has the whole team agreed to this change to ${tier.name}?\n\n` +
      "Sponsors rely on our tiers staying the same. Only save if the team has discussed and approved it." +
      (amountChanged
        ? `\n\nThe minimum changes from ${money(tier.minAmount)} to ${money(Number(form.minAmount) || 0)}, ` +
          "so sponsors may move to a different tier on the website straight away."
        : "")
    )
    if (!ok) return

    setSaving(true)
    setError("")
    try {
      const tiers = await updateTier(tier.id, fromForm(form))
      onSaved(tiers)
      setStatus("Saved! The website now shows this.")
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return (
    <form className="addSponsorCard tierEditor" onSubmit={save} style={{ "--tier": tier.color }}>
      <div className="tierEditorHeader">
        <div>
          <span className="tierEditorBadge" style={{ background: form.color }}>{tier.name}</span>
          {tier.isTitle && <span className="mutedText small"> · Only one sponsor can hold this tier</span>}
        </div>
        <span className="mutedText">
          {tierRange(tier)} · {sponsorCount ?? "–"} sponsor{sponsorCount === 1 ? "" : "s"} now
          {" · "}<Link to={`/history?area=tier&recordId=${tier.id}`}>History</Link>
        </span>
      </div>

      <div className="formRow">
        <div className="formGroup">
          <label htmlFor={`tier-${tier.id}-name`}>Name</label>
          <input
            id={`tier-${tier.id}-name`}
            type="text"
            maxLength={40}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            required
          />
        </div>

        <div className="formGroup">
          <label htmlFor={`tier-${tier.id}-min`}>Minimum ($ in the last 12 months)</label>
          <input
            id={`tier-${tier.id}-min`}
            type="number"
            min="1"
            step="1"
            value={form.minAmount}
            onChange={(e) => set("minAmount", e.target.value)}
            required
          />
        </div>

        <div className="formGroup tierColorGroup">
          <label htmlFor={`tier-${tier.id}-color`}>Color</label>
          <input
            id={`tier-${tier.id}-color`}
            type="color"
            value={form.color}
            onChange={(e) => set("color", e.target.value.toUpperCase())}
          />
        </div>
      </div>

      <div className="formGroup">
        <label htmlFor={`tier-${tier.id}-description`}>Short description</label>
        <input
          id={`tier-${tier.id}-description`}
          type="text"
          maxLength={300}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </div>

      <div className="formGroup">
        <label htmlFor={`tier-${tier.id}-benefits`}>Benefits</label>
        <textarea
          id={`tier-${tier.id}-benefits`}
          rows={Math.max(3, form.benefits.split("\n").length + 1)}
          value={form.benefits}
          onChange={(e) => set("benefits", e.target.value)}
        />
        <p className="fieldHint inline">One benefit per line, in the order they should be listed.</p>
      </div>

      <div className="tierToggles">
        <label>
          <input type="checkbox" checked={form.listedOnSite} onChange={(e) => set("listedOnSite", e.target.checked)} />
          List these sponsors on the public Sponsors page
        </label>
        <label>
          <input type="checkbox" checked={form.inCarousel} onChange={(e) => set("inCarousel", e.target.checked)} />
          Show their logos in the sponsor carousel
        </label>
        <label>
          <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
          Highlight as "Featured" on the Become a Sponsor page
        </label>
      </div>

      {error && <p className="formMessage">{error}</p>}
      {status && <p className="formMessage">{status}</p>}

      <div className="formActions">
        <button type="button" className="secondaryButton" disabled={!changed || saving} onClick={() => setForm(toForm(tier))}>
          Undo changes
        </button>
        <button type="submit" className="submitSponsor" disabled={!changed || saving}>
          {saving ? "Saving..." : `Save ${tier.name}`}
        </button>
      </div>
    </form>
  )
}

// How many sponsors are in each tier right now: { "Knight": 3, ... }
const loadCounts = (setCounts) =>
  getSponsors()
    .then((sponsors) => {
      const counts = {}
      for (const sponsor of sponsors) counts[sponsor.currentTier] = (counts[sponsor.currentTier] ?? 0) + 1
      setCounts(counts)
    })
    .catch(() => {})

// Sponsorship → Tiers: edit the six sponsorship levels shown on the public website
const EditTiers = () => {
  const [tiers, setTiers] = useState(null)
  const [counts, setCounts] = useState({})
  const [error, setError] = useState("")

  useEffect(() => {
    getTiers().then(setTiers).catch((err) => setError(err.message))
    loadCounts(setCounts)
  }, [])

  const handleSaved = (updated) => {
    setTiers(updated)
    // A new minimum or name can move sponsors between tiers
    loadCounts(setCounts)
  }

  return (
    <main className="addSponsorPage tiersPage">
      <div className="addSponsorHeader">
        <h1>Sponsor Tiers</h1>
        <p>
          The sponsorship levels shown on the Become a Sponsor page. A sponsor's tier is the
          highest one their donations from the last 12 months reach. The top tier can only
          have one sponsor: whoever reached it first. <Link to="/home/sponsorship">How tiers work</Link>
        </p>
      </div>

      <div className="tierWarning" role="note">
        <h2>⚠ Talk to the whole team before changing anything here</h2>
        <p>
          Sponsors decide what to give based on these tiers: the amounts, what each tier
          includes, and where their logo appears. If tiers change without warning, sponsors
          can feel misled, and that costs us their trust and future support.
        </p>
        <ul>
          <li><strong>Never change a tier on your own.</strong> Discuss it with the whole team (students, mentors and leads) and agree on it first.</li>
          <li><strong>Keep tiers consistent.</strong> Make changes between seasons, not in the middle of one.</li>
          <li><strong>Honor what sponsors were promised.</strong> Current sponsors keep the benefits of the tier they signed up for, even if the tier changes later.</li>
          <li><strong>Tell affected sponsors</strong> before a change goes live.</li>
        </ul>
        <p>Fixing a typo is fine. Changing amounts, names or benefits is a team decision.</p>
      </div>

      <div className="tierNotice">
        Changing a minimum amount moves sponsors between tiers on the website straight away.
        Each tier ends just below the next tier's minimum.
      </div>

      {error && <p className="formMessage">{error}</p>}
      {!tiers && !error && <p className="mutedText">Loading...</p>}

      {tiers && [...tiers].reverse().map((tier) => (
        <TierEditor
          // Re-create the form when this tier is saved, so it shows the saved values
          key={`${tier.id}-${tier.updatedAt}`}
          tier={tier}
          sponsorCount={counts[tier.name] ?? 0}
          onSaved={handleSaved}
        />
      ))}
    </main>
  )
}

export default EditTiers
