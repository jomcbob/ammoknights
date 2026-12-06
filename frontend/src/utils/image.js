// Asks Cloudinary for a resized, compressed copy of a photo in the best format for the
// visitor's browser (e.g. AVIF/WebP), so pages don't download full camera originals.
// Links that aren't Cloudinary photos are returned unchanged.
const sized = (url, width) => {
  if (!url || !url.includes("res.cloudinary.com/") || !url.includes("/image/upload/")) return url
  return url.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`)
}

export default sized
