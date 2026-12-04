import { useEffect, useState } from "react"
import { getTeamStats } from "../api_calls/get"

// Live team size from the database: { studentCount, mentorCount }.
// Both are null while loading (or if loading fails), so pages can show a placeholder.
// Use this anywhere the site says how many students or mentors are on the team.
const useTeamStats = () => {
  const [stats, setStats] = useState({ studentCount: null, mentorCount: null })

  useEffect(() => {
    getTeamStats()
      .then(setStats)
      .catch((error) => console.error("Failed to load team stats:", error))
  }, [])

  return stats
}

export default useTeamStats
