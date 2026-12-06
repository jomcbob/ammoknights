import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { getRobot } from "../api_calls/get"
import { updateRobot } from "../api_calls/patch"
import { deleteRobot } from "../api_calls/delete"
import RobotForm from "../components/RobotForm"
import { PUBLIC_SITE } from "../utils/site"

const EditRobot = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [robot, setRobot] = useState(null)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    getRobot(id)
      .then(setRobot)
      .catch((err) => setError(err.message))
  }, [id])

  const handleSubmit = async (changes) => {
    await updateRobot(id, changes)
    navigate(`/robots/${id}`)
  }

  const handleDelete = async () => {
    const ok = window.confirm(
      `Delete ${robot.name}? Its page and all of its photos will be removed. This can't be undone.\n\nTip: to just take it off the website, set "On the website" to Hidden instead.`
    )
    if (!ok) return

    setDeleting(true)
    try {
      await deleteRobot(id)
      navigate("/robots/view")
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <Link to={`/robots/${id}`} className="backLink">← Back to robot</Link>

        <div className="addSponsorHeader">
          <h1>Edit Robot</h1>
          <p>
            {robot ? <>Editing {robot.name} ({robot.year})</> : "Loading robot..."}
            {robot?.isVisible && (
              <> · <a href={`${PUBLIC_SITE}/robots/${robot.slug}`} target="_blank" rel="noreferrer">View its page ↗</a></>
            )}
          </p>
        </div>

        {error && <p className="formMessage">{error}</p>}

        {robot && (
          <RobotForm initialValues={robot} onSubmit={handleSubmit} submitLabel="Save Changes" submittingLabel="Saving...">
            <button type="button" className="dangerButton fullWidth" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete Robot"}
            </button>
          </RobotForm>
        )}
      </div>
    </main>
  )
}

export default EditRobot
