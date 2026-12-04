import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { getMentors } from "../api_calls/get"
import { updateMentor } from "../api_calls/patch"

const FILTERS = { current: "Current", past: "Past", all: "All" }

const ViewMentors = () => {
  const [mentors, setMentors] = useState(null)
  const [filter, setFilter] = useState("current")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const load = () =>
    getMentors()
      .then(setMentors)
      .catch((err) => setError(err.message))

  useEffect(() => {
    load()
  }, [])

  const counts = useMemo(() => {
    const list = mentors ?? []
    const current = list.filter((m) => m.isCurrent).length
    return { current, past: list.length - current, all: list.length }
  }, [mentors])

  const shown = (mentors ?? []).filter((m) =>
    filter === "all" ? true : filter === "current" ? m.isCurrent : !m.isCurrent
  )

  // Quick switch between current and past without opening the edit page
  const toggleStatus = async (event, mentor) => {
    event.stopPropagation()
    setError("")
    try {
      await updateMentor(mentor.id, { isCurrent: !mentor.isCurrent })
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="viewSponsorsPage">
      <div className="viewSponsorsHeader">
        <div>
          <h1>Mentors</h1>
          <p>Current mentors are shown on the website's home page.</p>
        </div>

        <div className="headerActions">
          <Link to="/mentors/add" className="primaryButton">+ Add Mentor</Link>
        </div>
      </div>

      <div className="segmented" role="tablist">
        {Object.entries(FILTERS).map(([value, label]) => (
          <button
            key={value}
            role="tab"
            aria-selected={filter === value}
            className={filter === value ? "active" : ""}
            onClick={() => setFilter(value)}
          >
            {label} <span className="count">{counts[value]}</span>
          </button>
        ))}
      </div>

      {error && <p className="formMessage">{error}</p>}

      {!mentors && !error && <p className="emptyState">Loading mentors...</p>}

      {mentors && shown.length === 0 && (
        <p className="emptyState">No {filter === "all" ? "" : FILTERS[filter].toLowerCase() + " "}mentors.</p>
      )}

      {shown.length > 0 && (
        <div className="tableWrapper">
          <table className="sponsorTable clickableRows">
            <thead>
              <tr>
                <th>Mentor</th>
                <th>Since</th>
                <th className="numberCell">Years</th>
                <th>Status</th>
                <th>Bio</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {shown.map((mentor) => (
                <tr key={mentor.id} onClick={() => navigate(`/mentors/${mentor.id}/edit`)}>
                  <td>
                    <div className="sponsorCell">
                      <div className="mentorThumb">
                        {mentor.photo
                          ? <img src={mentor.photo} alt="" />
                          : <span>{mentor.name.charAt(0).toUpperCase()}</span>}
                      </div>
                      <span className="sponsorName">{mentor.name}</span>
                    </div>
                  </td>
                  <td>{mentor.startYear}</td>
                  <td className="numberCell">{Math.max(new Date().getFullYear() - mentor.startYear, 0)}</td>
                  <td>
                    <span className={`statusBadge ${mentor.isCurrent ? "current" : "past"}`}>
                      {mentor.isCurrent ? "Current" : "Past"}
                    </span>
                  </td>
                  <td className="bioCell"><div className="bioClamp">{mentor.bio}</div></td>
                  <td>
                    <span className="rowActions">
                      <button className="textButton" onClick={(e) => toggleStatus(e, mentor)}>
                        Mark {mentor.isCurrent ? "past" : "current"}
                      </button>
                      <Link
                        to={`/mentors/${mentor.id}/edit`}
                        className="editLink"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Edit
                      </Link>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

export default ViewMentors
