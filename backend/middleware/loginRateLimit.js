// Simple in-memory limit on failed login attempts per IP.
// Resets when the server restarts, which is fine for a single small server.
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILURES = 10

const failures = new Map()

const loginRateLimit = (req, res, next) => {
  const now = Date.now()
  const entry = failures.get(req.ip)

  if (entry && now - entry.firstAt > WINDOW_MS) {
    failures.delete(req.ip)
  } else if (entry && entry.count >= MAX_FAILURES) {
    return res.status(429).json({ error: "Too many attempts, try again later" })
  }

  next()
}

const recordFailedLogin = (ip) => {
  const entry = failures.get(ip)
  if (entry) {
    entry.count += 1
  } else {
    failures.set(ip, { count: 1, firstAt: Date.now() })
  }
}

const clearFailedLogins = (ip) => failures.delete(ip)

export { loginRateLimit, recordFailedLogin, clearFailedLogins }
