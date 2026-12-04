import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { login } from "../api_calls/auth"
import { setToken } from "../auth/token"

const Login = () => {
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      const token = await login(password)
      setToken(token)
      navigate(location.state?.from || "/", { replace: true })
    } catch (error) {
      setMessage(error.message)
      setLoading(false)
    }
  }

  return (
    <main className="loginPage">
      <div className="addSponsorCard loginCard">
        <div className="addSponsorHeader">
          <h1>Admin Login</h1>
          <p>Enter the admin password to continue.</p>
        </div>

        <form onSubmit={handleSubmit} className="sponsorForm">
          <div className="formGroup">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoFocus
              required
            />
          </div>

          {message && <p className="formMessage">{message}</p>}

          <button type="submit" className="submitSponsor" disabled={loading}>
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>
      </div>
    </main>
  )
}

export default Login
