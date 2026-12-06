import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { getRobots } from "../api_calls/get"

// Robots → View Robots: a short list (photo, name, season). "View" opens everything else.
const ViewRobots = () => {
  const [robots, setRobots] = useState(null)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    getRobots()
      .then(setRobots)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <main className="viewSponsorsPage">
      <div className="viewSponsorsHeader">
        <div>
          <h1>Robots</h1>
          <p>Shown robots appear in "Our Robots" on the home page, newest season first, each with its own page.</p>
        </div>

        <div className="headerActions">
          <Link to="/robots/add" className="primaryButton">+ Add Robot</Link>
        </div>
      </div>

      {error && <p className="formMessage">{error}</p>}

      {!robots && !error && <p className="emptyState">Loading robots...</p>}

      {robots && robots.length === 0 && (
        <p className="emptyState">No robots yet. <Link to="/robots/add">Add the first one</Link>.</p>
      )}

      {robots && robots.length > 0 && (
        <div className="tableWrapper">
          <table className="sponsorTable clickableRows robotsTable">
            <thead>
              <tr>
                <th>Robot</th>
                <th>Season</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {robots.map((robot) => (
                <tr key={robot.id} onClick={() => navigate(`/robots/${robot.id}`)}>
                  <td>
                    <div className="sponsorCell">
                      <div className="robotThumb">
                        {robot.coverImage
                          ? <img src={robot.coverImage} alt="" />
                          : <span>{robot.name.charAt(0).toUpperCase()}</span>}
                      </div>
                      <span className="sponsorName">{robot.name}</span>
                      {!robot.isVisible && <span className="statusBadge past">Hidden</span>}
                    </div>
                  </td>
                  <td>{robot.year}</td>
                  <td className="actionsCell">
                    <Link to={`/robots/${robot.id}`} className="editLink" onClick={(e) => e.stopPropagation()}>
                      View
                    </Link>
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

export default ViewRobots
