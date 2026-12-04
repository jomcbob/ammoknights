import { useNavigate } from "react-router-dom"
import { addMentor } from "../api_calls/post"
import MentorForm from "../components/MentorForm"

const AddMentor = () => {
  const navigate = useNavigate()

  const handleSubmit = async (mentor) => {
    await addMentor(mentor)
    navigate("/mentors/view")
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <div className="addSponsorHeader">
          <h1>Add Mentor</h1>
          <p>Current mentors appear in "Meet Our Mentors" on the home page.</p>
        </div>

        <MentorForm
          onSubmit={handleSubmit}
          submitLabel="Add Mentor"
          submittingLabel="Adding Mentor..."
        />
      </div>
    </main>
  )
}

export default AddMentor
