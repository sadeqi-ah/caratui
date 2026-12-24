type CsvValue = string | number | Date | null | undefined

function toCell(value: CsvValue) {
  if (value === null || value === undefined) return ""
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "number") return String(value)
  // Spreadsheets run text that starts with one of these as a formula. What
  // people typed must never do that, so it gets a quote in front.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** The first row is the head. */
export const toCsv = (rows: CsvValue[][]) =>
  rows.map((row) => row.map(toCell).join(",")).join("\r\n")

/** Saves a table as a file that spreadsheets open. */
export function downloadCsv(name: string, rows: CsvValue[][]) {
  // The mark at the start tells Excel that the text is UTF-8.
  const blob = new Blob(["\ufeff", toCsv(rows)], {
    type: "text/csv;charset=utf-8",
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${name}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
