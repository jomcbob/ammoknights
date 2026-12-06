import { prisma } from "../lib/prisma.js"
import { parseMailingAddressInput } from "../lib/validate.js"
import { logChange } from "../lib/history.js"
import { serverError } from "./indexController.js"

// There is only ever one row, id 1
const ADDRESS_ID = 1

// The address as printed lines, e.g. ["C/O Jane Doe", "123 Main St", "Idaho Falls, ID 83401"]
const toLines = (address) =>
  [
    address.careOf ? `C/O ${address.careOf}` : "",
    address.street,
    `${address.city}, ${address.state} ${address.zip}`,
  ].filter(Boolean)

const readAddress = () => prisma.mailingAddress.findUnique({ where: { id: ADDRESS_ID } })

// Public: where sponsors mail checks. The location name (e.g. "Head mentor's address") is
// shown faded under the address so sponsors know why it's a house.
const getMailingAddress = async (req, res) => {
  try {
    const address = await readAddress()
    if (!address) return res.status(404).json({ error: "No mailing address has been set" })
    const { locationName, careOf, street, city, state, zip } = address
    return res.status(200).json({ locationName, careOf, street, city, state, zip, lines: toLines(address) })
  } catch (error) {
    return serverError(res, error)
  }
}

// Admin: everything, including the location name
const getMailingAddressAdmin = async (req, res) => {
  try {
    const address = await readAddress()
    if (!address) return res.status(404).json({ error: "No mailing address has been set" })
    return res.status(200).json({ ...address, lines: toLines(address) })
  } catch (error) {
    return serverError(res, error)
  }
}

const updateMailingAddress = async (req, res) => {
  const { data, error } = parseMailingAddressInput(req.body)
  if (error) return res.status(400).json({ error })

  try {
    const before = await readAddress()
    const saved = await prisma.mailingAddress.upsert({
      where: { id: ADDRESS_ID },
      update: data,
      create: { id: ADDRESS_ID, ...data },
    })
    await logChange({ area: "address", action: "updated", label: "Mailing address", before, after: saved })
    return res.status(200).json({ ...saved, lines: toLines(saved) })
  } catch (error) {
    return serverError(res, error)
  }
}

export { getMailingAddress, getMailingAddressAdmin, updateMailingAddress }
