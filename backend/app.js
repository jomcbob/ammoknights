import 'dotenv/config'
import express from 'express'
import cors from "cors"
import indexRouter from './routes/indexRoute.js'

const REQUIRED_ENV = ['DATABASE_URL', 'ADMIN_PASSWORD', 'JWT_SECRET']

const allowedOrigins = () =>
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

export function createApp() {
  const app = express()

  app.use(express.urlencoded({ extended: true }))
  app.use(cors({ origin: allowedOrigins() }))
  app.use(express.json())

  app.use("/", indexRouter)

  app.get('/{*splat}', (req, res, next) => {
    const err = new Error(`Page not found: ${req.originalUrl}`)
    err.statusCode = 404
    next(err)
  })

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.statusCode || err.status || 500
    if (status >= 500) console.error(err)
    // Don't leak internal error details to the client
    res.status(status).json({ error: status >= 500 ? "Internal server error" : err.message })
  })

  return app
}

if (process.env.NODE_ENV !== 'test') {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name])
  if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(', ')}. See .env.example.`)
    process.exit(1)
  }

  const app = createApp()
  const PORT = process.env.PORT || 3000

  app.listen(PORT, () => {
    console.log(`My Express app - listening on port ${PORT}!`)
  })
}

export default createApp
