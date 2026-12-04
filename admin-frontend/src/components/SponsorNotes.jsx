import { useState } from "react"
import { addNote } from "../api_calls/post"
import { updateNote } from "../api_calls/patch"
import { deleteNote } from "../api_calls/delete"
import { formatDateTime } from "../utils/dates"

// Notes count as edited if they were changed more than a few seconds after being written
const wasEdited = (note) => new Date(note.updatedAt) - new Date(note.createdAt) > 5000

const Note = ({ note, onChanged }) => {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(note.body)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const save = async () => {
    setBusy(true)
    setError("")
    try {
      await updateNote(note.id, text)
      setEditing(false)
      await onChanged()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const remove = async () => {
    if (!window.confirm("Delete this note?")) return
    setBusy(true)
    try {
      await deleteNote(note.id)
      await onChanged()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <li className="note">
      <div className="noteMeta">
        <span>
          {formatDateTime(note.createdAt)}
          {wasEdited(note) && ` · edited ${formatDateTime(note.updatedAt)}`}
        </span>

        {!editing && (
          <span className="rowActions">
            <button className="textButton" onClick={() => setEditing(true)} disabled={busy}>Edit</button>
            <button className="textButton dangerText" onClick={remove} disabled={busy}>Delete</button>
          </span>
        )}
      </div>

      {editing ? (
        <div className="noteEditor">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} autoFocus />
          <div className="formActions">
            <button className="primaryButton" onClick={save} disabled={busy || !text.trim()}>
              {busy ? "Saving..." : "Save"}
            </button>
            <button
              className="secondaryButton"
              onClick={() => { setEditing(false); setText(note.body) }}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="noteBody">{note.body}</p>
      )}

      {error && <p className="formMessage">{error}</p>}
    </li>
  )
}

const SponsorNotes = ({ sponsorId, notes, onChanged }) => {
  const [text, setText] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const handleAdd = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      await addNote(sponsorId, text)
      setText("")
      await onChanged()
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return (
    <section className="detailCard">
      <div className="detailCardHeader">
        <h2>Notes</h2>
        <span className="mutedText">Only visible to admins</span>
      </div>

      <form className="noteEditor" onSubmit={handleAdd}>
        <textarea
          placeholder="Add a note: calls, follow-ups, what they're interested in..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
        />
        <div className="formActions">
          <button type="submit" className="primaryButton" disabled={saving || !text.trim()}>
            {saving ? "Adding..." : "Add Note"}
          </button>
        </div>
      </form>

      {error && <p className="formMessage">{error}</p>}

      {notes.length === 0 ? (
        <p className="mutedText">No notes yet.</p>
      ) : (
        <ul className="noteList">
          {notes.map((note) => (
            <Note key={note.id} note={note} onChanged={onChanged} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default SponsorNotes
