import { useNavigate } from "react-router-dom"
import { addRobot } from "../api_calls/post"
import RobotForm from "../components/RobotForm"

const AddRobot = () => {
  const navigate = useNavigate()

  const handleSubmit = async (robot) => {
    const saved = await addRobot(robot)
    navigate(`/robots/${saved.id}`)
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <div className="addSponsorHeader">
          <h1>Add Robot</h1>
          <p>Robots appear in "Our Robots" on the home page, each with its own page of info, photos and CAD links.</p>
        </div>

        <RobotForm onSubmit={handleSubmit} submitLabel="Add Robot" submittingLabel="Adding Robot..." />
      </div>
    </main>
  )
}

export default AddRobot
