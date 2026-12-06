import { prisma } from "../lib/prisma.js"
import { parseHeroInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { serverError } from "./indexController.js"
import { replaceMedia } from "../lib/cloudinary.js"

// There is only ever one hero, stored as row id 1
const HERO_ID = 1
// Used only if the hero row is missing; the public site ships this file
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
    const before = await prisma.hero.findUnique({ where: { id: HERO_ID } })
    const hero = await prisma.hero.upsert({
      where: { id: HERO_ID },
      update: data,
      create: { id: HERO_ID, videoUrl: DEFAULT_VIDEO, ...data },
    })
    // Remove the old video/poster from Cloudinary if they were replaced
    replaceMedia(before?.videoUrl, hero.videoUrl)
    replaceMedia(before?.posterUrl, hero.posterUrl)
    await logChange({ area: "hero", action: "updated", label: "Home page video", before, after: hero })
    return res.status(200).json(hero)
  } catch (error) {
    return serverError(res, error)
  }
}

export { getHero, updateHero }
