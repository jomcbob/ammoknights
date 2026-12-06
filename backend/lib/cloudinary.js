import { createHash } from "node:crypto"
import { prisma } from "./prisma.js"

// Deletes old Cloudinary files when the admin replaces or removes them,
// so the account only keeps the media the website actually uses.
// Needs CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.
// If they aren't set, nothing is deleted (the old files just stay in Cloudinary).

const settings = () => ({
  cloud: process.env.CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET,
})

const isConfigured = () => {
  const { cloud, apiKey, apiSecret } = settings()
  return Boolean(cloud && apiKey && apiSecret)
}

// Reads the cloud, file type and public id out of a Cloudinary link like
// https://res.cloudinary.com/<cloud>/<image|video|raw>/upload/v123/<folder>/<name>.<ext>
const parseCloudinaryUrl = (url) => {
  let parsed
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  if (parsed.hostname !== "res.cloudinary.com") return null

  const [cloud, resourceType, deliveryType, ...rest] = parsed.pathname.split("/").filter(Boolean)
  if (deliveryType !== "upload" || rest.length === 0) return null

  // Everything after the version number (v123...) is the public id
  const versionIndex = rest.findIndex((part) => /^v\d+$/.test(part))
  const idParts = versionIndex >= 0 ? rest.slice(versionIndex + 1) : rest
  let publicId = decodeURIComponent(idParts.join("/"))
  // Images and videos are stored without their extension; "raw" files keep it
  if (resourceType !== "raw") publicId = publicId.replace(/\.[^./]+$/, "")

  return publicId ? { cloud, resourceType, publicId } : null
}

// True if any record on the site still points at this link
const isStillUsed = async (url) => {
  const counts = await Promise.all([
    prisma.section.count({ where: { image: url } }),
    prisma.mentor.count({ where: { photo: url } }),
    prisma.sponsor.count({ where: { logo: url } }),
    prisma.hero.count({ where: { OR: [{ videoUrl: url }, { posterUrl: url }] } }),
    prisma.robot.count({ where: { coverImage: url } }),
    // Gallery photos are stored as JSON [{ url, alt }]; this matches any entry with this url
    prisma.robot.count({ where: { photos: { array_contains: [{ url }] } } }),
  ])
  return counts.some((count) => count > 0)
}

const destroy = async ({ resourceType, publicId }) => {
  const { cloud, apiKey, apiSecret } = settings()
  const timestamp = Math.floor(Date.now() / 1000)
  // Cloudinary signs the parameters in alphabetical order, followed by the secret
  const signature = createHash("sha1")
    .update(`invalidate=true&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex")

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resourceType}/destroy`, {
    method: "POST",
    body: new URLSearchParams({
      public_id: publicId,
      timestamp: String(timestamp),
      invalidate: "true",
      api_key: apiKey,
      signature,
    }),
  })
  const result = await response.json().catch(() => ({}))
  if (result.result !== "ok" && result.result !== "not found") {
    console.warn(`Cloudinary: couldn't delete ${publicId}:`, result.error?.message ?? result)
  }
}

// Deletes these Cloudinary files if nothing on the site uses them any more.
// Never throws: a failed cleanup must not break the admin's save.
const deleteUnusedMedia = async (...urls) => {
  if (!isConfigured()) return

  for (const url of urls) {
    try {
      const asset = url && parseCloudinaryUrl(url)
      // Only touch files in this site's own Cloudinary account
      if (!asset || asset.cloud !== settings().cloud) continue
      if (await isStillUsed(url)) continue
      await destroy(asset)
    } catch (error) {
      console.warn(`Cloudinary: cleanup failed for ${url}:`, error.message)
    }
  }
}

// Call after saving: if the file changed, remove the old one from Cloudinary
const replaceMedia = (oldUrl, newUrl) => {
  if (oldUrl && oldUrl !== newUrl) return deleteUnusedMedia(oldUrl)
  return Promise.resolve()
}

export { deleteUnusedMedia, replaceMedia, parseCloudinaryUrl, isConfigured as cloudinaryConfigured }
