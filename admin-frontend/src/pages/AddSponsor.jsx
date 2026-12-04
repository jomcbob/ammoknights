import { useNavigate } from "react-router-dom"
import { addSponsor } from "../api_calls/post"
import SponsorForm from "../components/SponsorForm"

const AddSponsor = () => {
  const navigate = useNavigate()

  const handleSubmit = async (sponsor) => {
    const created = await addSponsor(sponsor)
    navigate(`/sponsors/${created.id}`)
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <div className="addSponsorHeader">
          <h1>Add Sponsor</h1>
          <p>Add a new sponsor and their first donation. Later donations can be added from the sponsor's page.</p>
        </div>

        <SponsorForm
          withDonation
          onSubmit={handleSubmit}
          submitLabel="Add Sponsor"
          submittingLabel="Adding Sponsor..."
        />
      </div>
    </main>
  )
}

export default AddSponsor
