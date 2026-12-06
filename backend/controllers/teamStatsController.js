import { prisma } from "../lib/prisma.js"
import { parseTeamStatsInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { serverError } from "./indexController.js"

// There is only ever one row, id 1
const STATS_ID = 1

// Number of students (stored) and number of current mentors (counted live)
const readStats = async () => {
  const [stats, mentorCount] = await Promise.all([
    prisma.teamStats.findUnique({ where: { id: STATS_ID } }),
    prisma.mentor.count({ where: { isCurrent: true } }),
  ])
  return {
    studentCount: stats?.studentCount ?? 0,
    mentorCount,
    updatedAt: stats?.updatedAt ?? null,
  }
}

// Public: used by the website wherever it says how many students and mentors we have
const getTeamStats = async (req, res) => {
  try {
    return res.status(200).json(await readStats())
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin: change the number of students
const updateTeamStats = async (req, res) => {
  const { data, error } = parseTeamStatsInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const before = await prisma.teamStats.findUnique({ where: { id: STATS_ID } })
    await prisma.teamStats.upsert({
      where: { id: STATS_ID },
      update: data,
      create: { id: STATS_ID, ...data },
    })
    await logChange({ area: "students", action: "updated", label: "Number of students", before: before ?? { studentCount: 0 }, after: data })
    return res.status(200).json(await readStats())
  } catch (error) {
    return serverError(res, error)
  }
}

export { getTeamStats, updateTeamStats }
