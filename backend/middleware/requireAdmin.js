import { verifyToken } from "../lib/auth.js"

const requireAdmin = (req, res, next) => {
  const header = req.get("Authorization") || ""
  const [scheme, token] = header.split(" ")

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Not logged in" })
  }

  try {
    const payload = verifyToken(token)
    if (payload.role !== "admin") throw new Error("Wrong role")
    return next()
  } catch {
    return res.status(401).json({ error: "Session expired, please log in again" })
  }
}

export default requireAdmin
