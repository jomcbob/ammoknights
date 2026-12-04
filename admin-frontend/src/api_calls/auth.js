import apiFetch from "./client"

const login = async (password) => {
  const { token } = await apiFetch("/login", { method: "POST", body: { password }, auth: false })
  return token
}

const checkSession = () => apiFetch("/session")

export { login, checkSession }
