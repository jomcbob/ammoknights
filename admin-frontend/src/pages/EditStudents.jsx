import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getTeamStats } from "../api_calls/get"
import { updateTeamStats } from "../api_calls/patch"
import { formatDateTime } from "../utils/dates"

// Students are only stored as a number (no names) to protect their privacy.
// The website shows this number, plus the number of current mentors, wherever
// it says how big the team is.
const EditStudents = () => {
  const [stats, setStats] = useState(null)
  const [studentCount, setStudentCount] = useState("")
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    getTeamStats()
      .then((data) => {
        setStats(data)
        setStudentCount(String(data.studentCount))
      })
      .catch((err) => setError(err.message))
  }, [])

  const changed = stats && studentCount !== String(stats.studentCount)

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    setStatus("")

    try {
      const saved = await updateTeamStats({ studentCount: Number(studentCount) })
      setStats(saved)
      setStudentCount(String(saved.studentCount))
      setStatus("Saved! The website now shows the new number.")
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return (
    <main className="addSponsorPage">
      <div className="addSponsorCard">
        <div className="addSponsorHeader">
          <h1>Students</h1>
          <p>
            How many students are on the team. Only the number is stored, never
            names. The website shows it on the Our Impact page.
          </p>
        </div>

        {error && <p className="formMessage">{error}</p>}

        {!stats && !error && <p className="mutedText">Loading...</p>}

        {stats && (
          <form className="sponsorForm" onSubmit={save}>
            <div className="formGroup">
              <label htmlFor="student-count">Number of students</label>
              <input
                id="student-count"
                type="number"
                min="0"
                max="1000"
                step="1"
                inputMode="numeric"
                value={studentCount}
                onChange={(e) => {
                  setStudentCount(e.target.value)
                  setStatus("")
                }}
                required
              />
              {stats.updatedAt && (
                <p className="fieldHint inline">Last changed {formatDateTime(stats.updatedAt)}</p>
              )}
            </div>

            <div className="formGroup">
              <span className="fieldLabel">Number of mentors</span>
              <p className="fieldHint inline">
                <strong>{stats.mentorCount}</strong> — counted automatically from mentors marked
                as current. <Link to="/mentors/view">Manage mentors</Link>
              </p>
            </div>

            {status && <p className="formMessage">{status}</p>}

            <div className="formActions">
              <button type="submit" className="submitSponsor" disabled={saving || !changed}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}

export default EditStudents
