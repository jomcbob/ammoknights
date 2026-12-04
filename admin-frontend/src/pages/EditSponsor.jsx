import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { getSponsor } from "../api_calls/get"
import { updateSponsor } from "../api_calls/patch"
import SponsorForm from "../components/SponsorForm"

// Edits a sponsor's info (name, email, website, logo). Donations are edited on the sponsor page.
const EditSponsor = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sponsor, setSponsor] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    getSponsor(id)
      .then(setSponsor)
      .catch((err) => setError(err.message))
  }, [id])

  const handleSubmit = async (changes) => {
    await updateSponsor(id, changes)
    navigate(`/sponsors/${id}`)
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <Link to={`/sponsors/${id}`} className="backLink">← Back to sponsor</Link>

        <div className="addSponsorHeader">
          <h1>Edit Sponsor Info</h1>
          <p>{sponsor ? `Editing ${sponsor.name}` : "Loading sponsor..."}</p>
        </div>

        {error && <p className="formMessage">{error}</p>}

        {sponsor && (
          <SponsorForm
            initialValues={{
              name: sponsor.name,
              email: sponsor.email,
              websiteUrl: sponsor.websiteUrl,
              logo: sponsor.logo,
            }}
            onSubmit={handleSubmit}
            submitLabel="Save Changes"
            submittingLabel="Saving..."
          />
        )}
      </div>
    </main>
  )
}

export default EditSponsor
