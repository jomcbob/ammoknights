// Shared helpers for invoices in the admin panel
import { todayInputValue } from "./dates"

// "Overdue" isn't stored: it's an unpaid invoice whose due date has passed
const invoiceStatus = (invoice) => {
  if (invoice.status === "PAID") return { key: "paid", label: "Paid" }
  if (invoice.status === "VOID") return { key: "void", label: "Void" }
  if (invoice.dueAt.slice(0, 10) < todayInputValue()) return { key: "overdue", label: "Overdue" }
  return { key: "unpaid", label: "Unpaid" }
}

// "2026-12-05" + 30 days -> "2027-01-04"
const addDays = (day, days) => {
  const date = new Date(`${day}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export { invoiceStatus, addDays }
