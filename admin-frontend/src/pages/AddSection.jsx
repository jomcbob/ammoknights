import { useNavigate } from "react-router-dom"
import { addSection } from "../api_calls/post"
import SectionForm from "../components/SectionForm"

const AddSection = () => {
  const navigate = useNavigate()

  const handleSubmit = async (section) => {
    await addSection(section)
    navigate("/sections/view")
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <div className="addSponsorHeader">
          <h1>Add Section</h1>
          <p>New sections are added at the bottom. You can reorder them from View Sections.</p>
        </div>

        <SectionForm
          onSubmit={handleSubmit}
          submitLabel="Add Section"
          submittingLabel="Adding Section..."
        />
      </div>
    </main>
  )
}

export default AddSection
