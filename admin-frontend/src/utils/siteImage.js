const SITE_URL = import.meta.env.VITE_SITE_URL || "http://localhost:5173"

// Some images are files in the public website's folder (e.g. /teamphotos/pit.jpg).
// The admin panel runs on a different address, so point those at the website.
const siteImage = (src) => (src && src.startsWith("/") ? `${SITE_URL}${src}` : src)

export default siteImage
