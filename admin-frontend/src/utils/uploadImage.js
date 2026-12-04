const LIMITS = {
  image: { maxSize: 25_000_000, label: "25MB" },
  // Cloudinary's free plan allows videos up to 100MB
  video: { maxSize: 100_000_000, label: "100MB" },
}

// Uploads an image or video to Cloudinary and returns the upload result (use .secure_url).
// Throws an Error with a readable message if anything goes wrong.
const uploadFile = async (file, kind = "image") => {
  const { maxSize, label } = LIMITS[kind]

  if (!file) throw new Error("No file provided")
  if (!file.type.startsWith(`${kind}/`)) throw new Error(`Please choose a${kind === "image" ? "n image" : " video"} file`)
  if (file.size > maxSize) throw new Error(`File is too large (max ${label})`)

  const formData = new FormData()

  formData.append("file", file)
  formData.append("folder", "ammoknights_website_imgs")
  formData.append("upload_preset", "ammoknights_website_imgs")

  let res
  try {
    res = await fetch(
      `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/${kind}/upload`,
      { method: "POST", body: formData }
    )
  } catch {
    throw new Error("Could not reach the upload service")
  }

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.error?.message || "Upload failed")
  }

  return data
}

const uploadImage = (file) => uploadFile(file, "image")
const uploadVideo = (file) => uploadFile(file, "video")

export { uploadVideo }
export default uploadImage
