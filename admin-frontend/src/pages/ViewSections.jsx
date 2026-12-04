import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getSections } from "../api_calls/get"
import { updateSection, reorderSections } from "../api_calls/patch"
import siteImage from "../utils/siteImage"

const firstParagraph = (content) => content.split(/\n\s*\n/)[0] ?? ""

const ViewSections = () => {
  const [sections, setSections] = useState(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getSections()
      .then(setSections)
      .catch((err) => setError(err.message))
  }, [])

  // Moves a section up (-1) or down (+1) and saves the new order
  const move = async (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= sections.length) return

    const reordered = [...sections]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]

    const previous = sections
    setSections(reordered)
    setBusy(true)
    setError("")
    try {
      setSections(await reorderSections(reordered.map((s) => s.id)))
    } catch (err) {
      setSections(previous)
      setError(err.message)
    }
    setBusy(false)
  }

  const toggleVisible = async (section) => {
    setBusy(true)
    setError("")
    try {
      const updated = await updateSection(section.id, { isVisible: !section.isVisible })
      setSections((list) => list.map((s) => (s.id === updated.id ? updated : s)))
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  // The website alternates the photo side across the sections it shows (hidden ones are skipped)
  const layouts = {}
  ;(sections ?? [])
    .filter((section) => section.isVisible)
    .forEach((section, shownIndex) => {
      if (!section.image) layouts[section.id] = "Text only"
      else layouts[section.id] = shownIndex % 2 === 1 ? "Photo on left" : "Photo on right"
    })
  const layoutFor = (section) => layouts[section.id] ?? "Hidden"

  return (
    <main className="viewSponsorsPage">
      <div className="viewSponsorsHeader">
        <div>
          <h1>Home Page Sections</h1>
          <p>Shown on the home page in this order. The photo side alternates automatically.</p>
        </div>

        <div className="headerActions">
          <Link to="/sections/add" className="primaryButton">+ Add Section</Link>
        </div>
      </div>

      {error && <p className="formMessage">{error}</p>}

      {!sections && !error && <p className="emptyState">Loading sections...</p>}

      {sections && sections.length === 0 && (
        <p className="emptyState">No sections yet. Add one to show it on the home page.</p>
      )}

      {sections && sections.length > 0 && (
        <ol className="sectionList">
          {sections.map((section, index) => (
            <li key={section.id} className={`sectionItem ${section.isVisible ? "" : "hiddenSection"}`}>
              <div className="orderButtons">
                <button
                  onClick={() => move(index, -1)}
                  disabled={busy || index === 0}
                  aria-label={`Move ${section.title} up`}
                >
                  ↑
                </button>
                <span>{index + 1}</span>
                <button
                  onClick={() => move(index, 1)}
                  disabled={busy || index === sections.length - 1}
                  aria-label={`Move ${section.title} down`}
                >
                  ↓
                </button>
              </div>

              <div className="sectionThumb">
                {section.image
                  ? <img src={siteImage(section.image)} alt="" />
                  : <span>No photo</span>}
              </div>

              <div className="sectionSummary">
                <div className="sectionTitleRow">
                  <h2>{section.title}</h2>
                  <span className={`statusBadge ${section.isVisible ? "current" : "past"}`}>
                    {layoutFor(section)}
                  </span>
                </div>
                <p className="bioClamp">{firstParagraph(section.content) || <em>No text</em>}</p>
              </div>

              <div className="rowActions">
                <button className="textButton" onClick={() => toggleVisible(section)} disabled={busy}>
                  {section.isVisible ? "Hide" : "Show"}
                </button>
                <Link to={`/sections/${section.id}/edit`} className="editLink">Edit</Link>
              </div>
            </li>
          ))}
        </ol>
      )}
    </main>
  )
}

export default ViewSections
