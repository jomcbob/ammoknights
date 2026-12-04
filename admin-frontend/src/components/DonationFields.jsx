// The amount / type / date / description inputs for one donation.
// Controlled: pass the current values and an onChange(field, value).
const DonationFields = ({ values, onChange, idPrefix = "donation" }) => (
  <>
    <div className="formRow">
      <div className="formGroup">
        <label htmlFor={`${idPrefix}-amount`}>Amount ($)</label>
        <input
          id={`${idPrefix}-amount`}
          type="number"
          min={0}
          step={1}
          placeholder="Whole dollars, e.g. 1000"
          value={values.amount}
          onChange={(event) => onChange("amount", event.target.value)}
          required
        />
      </div>

      <div className="formGroup">
        <label htmlFor={`${idPrefix}-type`}>Type</label>
        <select
          id={`${idPrefix}-type`}
          value={values.type}
          onChange={(event) => onChange("type", event.target.value)}
        >
          <option value="CASH">Cash</option>
          <option value="SERVICE">Service</option>
        </select>
      </div>

      <div className="formGroup">
        <label htmlFor={`${idPrefix}-date`}>Date</label>
        <input
          id={`${idPrefix}-date`}
          type="date"
          value={values.donatedAt}
          onChange={(event) => onChange("donatedAt", event.target.value)}
          required
        />
      </div>
    </div>

    <div className="formGroup">
      <label htmlFor={`${idPrefix}-description`}>Details (optional)</label>
      <input
        id={`${idPrefix}-description`}
        type="text"
        placeholder="e.g. Laser cutting for the 2027 robot, check #1042"
        value={values.description}
        onChange={(event) => onChange("description", event.target.value)}
      />
    </div>
  </>
)

export default DonationFields
