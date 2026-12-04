import { useEffect, useState } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { getToken } from "../auth/token"
import { checkSession } from "../api_calls/auth"

// Wraps admin pages: sends the user to /login unless they have a valid session
const RequireAuth = ({ children }) => {
  const location = useLocation()
  const hasToken = Boolean(getToken())
  const [status, setStatus] = useState(hasToken ? "checking" : "invalid")

  useEffect(() => {
    if (!hasToken) return

    checkSession()
      .then(() => setStatus("valid"))
      .catch(() => setStatus("invalid"))
  }, [hasToken])

  if (status === "checking") return null

  if (status === "invalid") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}

export default RequireAuth
