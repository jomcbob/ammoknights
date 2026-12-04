import crypto from "node:crypto"
import jwt from "jsonwebtoken"

const TOKEN_LIFETIME = "12h"

const getSecret = () => {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error("JWT_SECRET is not set")
  return secret
}

// Compare hashes so the check takes the same time no matter how much of the password matches
const passwordMatches = (attempt) => {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected || typeof attempt !== "string") return false

  const a = crypto.createHash("sha256").update(attempt).digest()
  const b = crypto.createHash("sha256").update(expected).digest()
  return crypto.timingSafeEqual(a, b)
}

const createToken = () =>
  jwt.sign({ role: "admin" }, getSecret(), { expiresIn: TOKEN_LIFETIME })

const verifyToken = (token) => jwt.verify(token, getSecret())

export { passwordMatches, createToken, verifyToken }
