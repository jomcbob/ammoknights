import { prisma } from "../lib/prisma.js"
import { parseHeroInput } from "../lib/validate.js"
import { serverError } from "./indexController.js"

// There is only ever one hero, stored as row id 1
const HERO_ID = 1
const DEFAULT_VIDEO = "/hero-gameplay.mp4"

const getHero = async (req, res) => {
  try {
    const hero = await prisma.hero.findUnique({ where: { id: HERO_ID } })
    return res.status(200).json(hero ?? { id: HERO_ID, videoUrl: DEFAULT_VIDEO, posterUrl: "" })
  } catch (error) {
    return serverError(res, error)
  }
}

const updateHero = async (req, res) => {
  const { data, error } = parseHeroInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const hero = await prisma.hero.upsert({
      where: { id: HERO_ID },
      update: data,
      create: { id: HERO_ID, videoUrl: DEFAULT_VIDEO, ...data },
    })
    return res.status(200).json(hero)
  } catch (error) {
    return serverError(res, error)
  }
}

export { getHero, updateHero }
