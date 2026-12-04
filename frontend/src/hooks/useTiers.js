import { useEffect, useState } from "react"
import { getTiers } from "../api_calls/get"

// "$1,000–$1,999", or "$20,000+" for the top tier
const dollars = (amount) => `$${amount.toLocaleString("en-US")}`
export const tierRange = (tier) =>
  tier.maxAmount == null ? `${dollars(tier.minAmount)}+` : `${dollars(tier.minAmount)}–${dollars(tier.maxAmount)}`

// Sponsorship tiers from the database (edited in the admin panel), lowest first.
// tiers is null while loading; failed is true if they couldn't be loaded.
const useTiers = () => {
  const [state, setState] = useState({ tiers: null, failed: false })

  useEffect(() => {
    getTiers()
      .then((tiers) => setState({ tiers, failed: false }))
      .catch((error) => {
        console.error("Failed to load sponsorship tiers:", error)
        setState({ tiers: null, failed: true })
      })
  }, [])

  return state
}

export default useTiers
