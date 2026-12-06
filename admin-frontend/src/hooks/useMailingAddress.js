import { useEffect, useState } from "react"
import apiFetch from "../api_calls/client"

// The team's mailing address (Sponsorship → Mailing Address), shared by every invoice.
// Loaded once and reused; saving a new address calls setMailingAddressCache.
let cached = null

const loadMailingAddress = () => {
  if (!cached) {
    cached = apiFetch("/mailing-address", { auth: false }).catch((error) => {
      cached = null
      throw error
    })
  }
  return cached
}

const setMailingAddressCache = (address) => {
  cached = Promise.resolve(address)
}

// { lines } with lines = ["3836 Heath Circle", "Idaho Falls, ID 83401"], or null while loading
const useMailingAddress = () => {
  const [address, setAddress] = useState(null)

  useEffect(() => {
    loadMailingAddress()
      .then(setAddress)
      .catch((error) => console.error("Failed to load the mailing address:", error))
  }, [])

  return address
}

export { loadMailingAddress, setMailingAddressCache }
export default useMailingAddress
