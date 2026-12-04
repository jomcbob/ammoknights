import { getToken, clearToken } from "../auth/token"

const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"

// Fetch wrapper that adds the login token and throws a readable Error on failure.
// If the server says the session is invalid, the token is cleared and the user is sent to /login.
const apiFetch = async (path, { method = "GET", body, auth = true } = {}) => {
  const headers = {}
  if (body !== undefined) headers["Content-Type"] = "application/json"

  const token = getToken()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error("Could not reach the server. Is the backend running?")
  }

  const data = await response.json().catch(() => ({}))

  if (response.status === 401 && auth) {
    clearToken()
    if (window.location.pathname !== "/login") window.location.assign("/login")
  }

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`)
  }

  return data
}

export default apiFetch
