// Amounts are strings such as "1204.5", from the first key press to the form.
// Tokens have up to 18 decimals, and a number would change the last ones.

const separators = /[,،٫]/

/** Persian and Arabic digits become Latin ones, one for one. */
function latinDigits(text: string) {
  return text
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
}

const digitsAndPoints = (text: string) => text.replace(/[^\d.]/g, "")

/** "1204.5" to "1,204.5". A point at the end stays, for while it is typed. */
export function formatAmount(value: string) {
  const [whole, ...rest] = value.split(".")
  return [whole.replace(/\B(?=(\d{3})+$)/g, ","), ...rest].join(".")
}

/** What is in the field to a value: "5." is still being typed, and means "5". */
export function toAmount(text: string) {
  return text.replace(/\.$/, "")
}

/** Drops extra decimals, never rounds up. Null when it is not one amount. */
export function parseAmount(text: string, decimals: number) {
  const numbers = latinDigits(text)
    .replace(/٬/g, "")
    .match(/[-−]?[\d.,،٫](?:[\d.,،٫'’]|\s(?=\d))*(?:e[-+]?\d+)?/gi)
  if (numbers?.length !== 1 || /[-−e]/i.test(numbers[0])) return null

  const number = numbers[0].replace(/[\s'’]/g, "").replace(/[،٫]/g, ",")
  const points = number.split(".").length - 1
  const commas = number.split(",").length - 1
  // The last kind of separator marks the decimals, unless it repeats. A single
  // comma before three digits groups them, as in the amounts shown here.
  let point = ""
  if (points && commas) {
    point = number.lastIndexOf(".") > number.lastIndexOf(",") ? "." : ","
    if ((point === "." ? points : commas) > 1) return null
  } else if (points === 1) {
    point = "."
  } else if (commas === 1 && !/^[1-9]\d{0,2},\d{3}$/.test(number)) {
    point = ","
  }

  const [whole, fraction = ""] = point ? number.split(point) : [number]
  // Groups that are not of three mean the text was read wrong. Better nothing
  // than another amount.
  if (/\D/.test(whole) && !/^\d{1,3}([.,]\d{3})+$/.test(whole)) return null
  const digits = whole.replace(/\D/g, "").replace(/^0+(?=\d)/, "")
  if (!digits && !fraction) return null
  const kept = fraction.slice(0, decimals)
  return (digits || "0") + (kept && `.${kept}`)
}

/**
 * Turns what the browser made of an edit into an amount, and finds where the
 * caret goes once the amount is formatted.
 */
export function editAmount({
  raw,
  start,
  caret,
  previous,
  inputType,
  decimals,
}: {
  /** The text in the field after the edit, and the caret in it. */
  raw: string
  caret: number
  /** Where the caret or the selection started before the edit. */
  start: number
  /** The formatted text before the edit. */
  previous: string
  inputType: string
  decimals: number
}) {
  const deletes = inputType.startsWith("delete")
  const unchanged = {
    text: digitsAndPoints(previous),
    caret: Math.max(0, caret - (raw.length - previous.length)),
  }
  let before = latinDigits(raw.slice(0, caret))
  // Suggestions, dictation and some clipboards insert many characters at once.
  const inserted = deletes ? "" : before.slice(start)
  if (inserted.length > 1 && /[^\d.]|\..*\./.test(inserted)) {
    const amount = parseAmount(inserted, decimals)
    if (amount === null) return unchanged
    before = before.slice(0, start) + amount
  }
  // Many keyboards only have a comma for decimals. One that was just typed is
  // right before the caret, so it differs from the ones that group digits.
  if (!deletes && separators.test(before.slice(-1))) {
    before = `${before.slice(0, -1)}.`
  }
  let left = digitsAndPoints(before)
  let right = digitsAndPoints(latinDigits(raw.slice(caret)))

  // Only a grouping comma was deleted, so take the digit next to it.
  if (deletes && left + right === digitsAndPoints(previous)) {
    if (inputType.endsWith("Forward")) right = right.slice(1)
    else left = left.slice(0, -1)
  }

  const joined = left + right
  const points = joined.split(".").length - 1
  if (points > (decimals > 0 ? 1 : 0)) {
    return unchanged
  }

  const [whole, fraction] = joined.split(".")
  const extra = Math.max(0, (fraction?.length ?? 0) - decimals)
  const text =
    (whole.replace(/^0+(?=\d)/, "") || (fraction === undefined ? "" : "0")) +
    (fraction === undefined ? "" : `.${fraction.slice(0, decimals)}`)

  // Counted from the end, since only what is before the caret can change.
  const formatted = formatAmount(text)
  let position = formatted.length
  let remaining = Math.max(0, right.length - extra)
  while (remaining > 0 && position > 0) {
    position -= 1
    if (formatted[position] !== ",") remaining -= 1
  }
  if (formatted[position - 1] === ",") position -= 1

  return { text, caret: position }
}
