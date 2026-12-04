import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { getSection } from "../api_calls/get"
import { updateSection } from "../api_calls/patch"
import { deleteSection } from "../api_calls/delete"
import SectionForm from "../components/SectionForm"

const EditSection = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [section, setSection] = useState(null)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    getSection(id)
      .then(setSection)
      .catch((err) => setError(err.message))
  }, [id])

  const handleSubmit = async (changes) => {
    await updateSection(id, changes)
    navigate("/sections/view")
  }

  const handleDelete = async () => {
    const ok = window.confirm(
      `Delete "${section.title}"? This can't be undone.\n\nTip: to take it off the website but keep it, set "On the website" to Hidden instead.`
    )
    if (!ok) return

    setDeleting(true)
    try {
      await deleteSection(id)
      navigate("/sections/view")
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <Link to="/sections/view" className="backLink">← Back to sections</Link>

        <div className="addSponsorHeader">
          <h1>Edit Section</h1>
          <p>{section ? `Editing "${section.title}"` : "Loading section..."}</p>
        </div>

        {error && <p className="formMessage">{error}</p>}

        {section && (
          <SectionForm
            initialValues={section}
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
              {deleting ? "Deleting..." : "Delete Section"}
            </button>
          </SectionForm>
        )}
      </div>
    </main>
  )
}

export default EditSection
