import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { getSponsor } from "../api_calls/get"
import { deleteSponsor } from "../api_calls/delete"
import DonationHistory from "../components/DonationHistory"
import SponsorNotes from "../components/SponsorNotes"
import { formatDate } from "../utils/dates"
import { money, inRange, sumDonations } from "../utils/donations"

const SponsorDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sponsor, setSponsor] = useState(null)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(
    () => getSponsor(id).then(setSponsor).catch((err) => setError(err.message)),
    [id]
  )

  useEffect(() => {
    load()
  }, [load])

  const handleDelete = async () => {
    const count = sponsor.donations.length
    const ok = window.confirm(
      `Delete ${sponsor.name}? This also deletes their ${count} donation${count === 1 ? "" : "s"} and all notes. This can't be undone.`
    )
    if (!ok) return

    setDeleting(true)
    try {
      await deleteSponsor(id)
      navigate("/sponsors/view")
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  if (!sponsor) {
    return (
      <main className="viewSponsorsPage">
        <Link to="/sponsors/view" className="backLink">← All sponsors</Link>
        {error ? <p className="formMessage">{error}</p> : <p className="emptyState">Loading sponsor...</p>}
      </main>
    )
  }

  const { donations } = sponsor
  const lifetime = sumDonations(donations)
  const last12 = sumDonations(inRange(donations, "12m"))
  // donations come newest first
  const latest = donations[0]
  const first = donations[donations.length - 1]

  return (
    <main className="viewSponsorsPage">
      <Link to="/sponsors/view" className="backLink">← All sponsors</Link>

      <section className="sponsorProfile">
        <div className="sponsorThumb large">
          {sponsor.logo
            ? <img src={sponsor.logo} alt="" />
            : <span>{sponsor.name.charAt(0).toUpperCase()}</span>}
        </div>

        <div className="profileInfo">
          <h1>{sponsor.name}</h1>
          <a href={`mailto:${sponsor.email}`} className="sponsorSite">{sponsor.email}</a>
          {sponsor.websiteUrl && (
            <a href={sponsor.websiteUrl} target="_blank" rel="noopener noreferrer" className="sponsorSite">
              {sponsor.websiteUrl}
            </a>
          )}
          <span className="mutedText">Sponsor since {formatDate(first?.donatedAt ?? sponsor.createdAt)}</span>
        </div>

        <div className="headerActions">
          <Link to={`/sponsors/invoices/new?sponsorId=${id}`} className="secondaryButton">Create Invoice</Link>
          <Link to={`/history?sponsorId=${id}`} className="secondaryButton">History</Link>
          <Link to={`/sponsors/${id}/edit`} className="secondaryButton">Edit Info</Link>
          <button className="dangerButton" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete Sponsor"}
          </button>
        </div>
      </section>

      {error && <p className="formMessage">{error}</p>}

      <div className="sponsorStats">
        <div className="statCard">
          <span>Lifetime total</span>
          <strong>{money(lifetime)}</strong>
        </div>
        <div className="statCard">
          <span>Last 12 months</span>
          <strong>{money(last12)}</strong>
        </div>
        <div className="statCard">
          <span>Current tier</span>
          <strong>{sponsor.currentTier}</strong>
        </div>
        <div className="statCard">
          <span>Donations</span>
          <strong>{donations.length}</strong>
        </div>
        <div className="statCard">
          <span>Last donation</span>
          <strong>{latest ? formatDate(latest.donatedAt) : "—"}</strong>
        </div>
      </div>

      <DonationHistory sponsorId={sponsor.id} donations={donations} onChanged={load} />

      <SponsorNotes sponsorId={sponsor.id} notes={sponsor.notes} onChanged={load} />
    </main>
  )
}

export default SponsorDetail
