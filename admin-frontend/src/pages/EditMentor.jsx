import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { getMentor } from "../api_calls/get"
import { updateMentor } from "../api_calls/patch"
import { deleteMentor } from "../api_calls/delete"
import MentorForm from "../components/MentorForm"

const EditMentor = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [mentor, setMentor] = useState(null)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    getMentor(id)
      .then(setMentor)
      .catch((err) => setError(err.message))
  }, [id])

  const handleSubmit = async (changes) => {
    await updateMentor(id, changes)
    navigate("/mentors/view")
  }

  const handleDelete = async () => {
    const ok = window.confirm(
      `Delete ${mentor.name}? This can't be undone.\n\nTip: to just hide them from the website, set their status to "Past mentor" instead.`
    )
    if (!ok) return

    setDeleting(true)
    try {
      await deleteMentor(id)
      navigate("/mentors/view")
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <Link to="/mentors/view" className="backLink">← Back to mentors</Link>

        <div className="addSponsorHeader">
          <h1>Edit Mentor</h1>
          <p>{mentor ? `Editing ${mentor.name}` : "Loading mentor..."}</p>
        </div>

        {error && <p className="formMessage">{error}</p>}

        {mentor && (
          <MentorForm
            initialValues={mentor}
            onSubmit={handleSubmit}
            submitLabel="Save Changes"
            submittingLabel="Saving..."
          >
            <button
              type="button"
              className="dangerButton fullWidth"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Mentor"}
            </button>
          </MentorForm>
        )}
      </div>
    </main>
  )
}

export default EditMentor
