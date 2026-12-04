import { useState } from "react"
import DonationForm from "./DonationForm"
import { addDonation } from "../api_calls/post"
import { updateDonation } from "../api_calls/patch"
import { deleteDonation } from "../api_calls/delete"
import { formatDate } from "../utils/dates"
import { money, typeLabel, sumDonations } from "../utils/donations"

const DonationHistory = ({ sponsorId, donations, onChanged }) => {
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState("")
  const lifetimeValue = sumDonations(donations)

  const handleAdd = async (values) => {
    await addDonation(sponsorId, values)
    setAdding(false)
    await onChanged()
  }

  const handleEdit = async (id, values) => {
    await updateDonation(id, values)
    setEditingId(null)
    await onChanged()
  }

  const handleDelete = async (donation) => {
    const label = `${money(donation.amount)} on ${formatDate(donation.donatedAt)}`
    if (!window.confirm(`Delete the ${label} donation?`)) return

    setError("")
    try {
      await deleteDonation(donation.id)
      await onChanged()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="detailCard">
      <div className="detailCardHeader">
        <div>
          <h2>Donation History</h2>
          <p className="lifetimeValue">
            Lifetime value <strong>{money(lifetimeValue)}</strong>
            <span className="mutedText">
              {" "}across {donations.length} donation{donations.length === 1 ? "" : "s"}
            </span>
          </p>
        </div>
        {!adding && (
          <button className="primaryButton" onClick={() => { setAdding(true); setEditingId(null) }}>
            + Add Donation
          </button>
        )}
      </div>

      {adding && (
        <div className="inlineForm">
          <h3>New Donation</h3>
          <DonationForm
            idPrefix="new-donation"
            submitLabel="Add Donation"
            onSubmit={handleAdd}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      {error && <p className="formMessage">{error}</p>}

      {donations.length === 0 ? (
        <p className="mutedText">No donations recorded yet.</p>
      ) : (
        <div className="tableWrapper flat">
          <table className="sponsorTable">
            <thead>
              <tr>
                <th>Date</th>
                <th className="numberCell">Amount</th>
                <th>Type</th>
                <th>Details</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) =>
                editingId === donation.id ? (
                  <tr key={donation.id} className="editingRow">
                    <td colSpan={5}>
                      <DonationForm
                        idPrefix={`donation-${donation.id}`}
                        donation={donation}
                        onSubmit={(values) => handleEdit(donation.id, values)}
                        onCancel={() => setEditingId(null)}
                      />
                    </td>
                  </tr>
                ) : (
                  <tr key={donation.id}>
                    <td>{formatDate(donation.donatedAt)}</td>
                    <td className="numberCell">{money(donation.amount)}</td>
                    <td>
                      <span className={`typeBadge ${donation.type === "SERVICE" ? "service" : "cash"}`}>
                        {typeLabel(donation.type)}
                      </span>
                    </td>
                    <td className="wrapCell">{donation.description || <span className="mutedText">—</span>}</td>
                    <td>
                      <span className="rowActions">
                        <button
                          className="textButton"
                          onClick={() => { setEditingId(donation.id); setAdding(false) }}
                        >
                          Edit
                        </button>
                        <button className="textButton dangerText" onClick={() => handleDelete(donation)}>
                          Delete
                        </button>
                      </span>
                    </td>
                  </tr>
                )
              )}
            </tbody>
            <tfoot>
              <tr>
                <td>Lifetime value</td>
                <td className="numberCell">{money(lifetimeValue)}</td>
                <td colSpan={3} />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  )
}

export default DonationHistory
