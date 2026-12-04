import { passwordMatches, createToken } from "../lib/auth.js"
import { recordFailedLogin, clearFailedLogins } from "../middleware/loginRateLimit.js"

const login = (req, res) => {
  const { password } = req.body ?? {}

  if (!passwordMatches(password)) {
    recordFailedLogin(req.ip)
    return res.status(401).json({ error: "Incorrect password" })
  }

  clearFailedLogins(req.ip)
  return res.json({ token: createToken() })
}

// Lets the admin app check whether a saved token is still valid
const checkSession = (req, res) => {
  res.json({ ok: true })
}

export { login, checkSession }
