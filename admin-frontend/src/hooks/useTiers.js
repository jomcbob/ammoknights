import { useEffect, useState } from "react"
import { getTiers } from "../api_calls/get"

// Sponsorship tiers from the database, lowest first. null while loading (or if loading fails).
const useTiers = () => {
  const [tiers, setTiers] = useState(null)

  useEffect(() => {
    getTiers()
      .then(setTiers)
      .catch((error) => console.error("Failed to load tiers:", error))
  }, [])

  return tiers
}

export default useTiers
