/** A day of the calendar on the wall. The time in a Date is left out. */
export const toDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** Keeps the day, or takes the last one of a shorter month. */
export function addMonths(date: Date, months: number) {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
  first.setDate(Math.min(date.getDate(), last.getDate()))
  return first
}

export const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1)

/** A number that only depends on the day, such as 20261224. */
export const dayKey = (date: Date) =>
  date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()

export const fromDayKey = (key: number) =>
  new Date(
    Math.floor(key / 10000),
    (Math.floor(key / 100) % 100) - 1,
    key % 100
  )

/** Such as 2026-12-24, for forms and servers. */
export const toIsoDay = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")

/**
 * Such as "1 – 14 Dec". Servers and browsers put different spaces around the
 * dash, which React would see as another text.
 */
export const formatDayRange = (
  format: Intl.DateTimeFormat,
  from: Date,
  to: Date
) => format.formatRange(from, to).replace(/[\u2009\u202f\u00a0]/g, " ")

/** Such as 2026-12-24T18:30:00+03:30, which means one moment everywhere. */
export function toIsoMoment(date: Date) {
  const two = (value: number) => String(value).padStart(2, "0")
  const offset = -date.getTimezoneOffset()
  const size = Math.abs(offset)
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()]
  return `${toIsoDay(date)}T${time.map(two).join(":")}${offset < 0 ? "-" : "+"}${two(Math.floor(size / 60))}:${two(size % 60)}`
}

/** Reads 2026-12-24. Gives nothing for text that is no day. */
export function fromIsoDay(text = "") {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text) ?? []
  if (!year) return null
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  return toIsoDay(date) === text ? date : null
}

// Browsers do not all know where a week starts, and the server and the browser
// have to agree, so the places that do not start on Monday are listed here.
const sunday =
  "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW"
const saturday = "AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY"

/** From 0 for Sunday to 6 for Saturday. */
export function getWeekStart(locale: string) {
  const region = new Intl.Locale(locale).maximize().region ?? ""
  if (sunday.split(" ").includes(region)) return 0
  return saturday.split(" ").includes(region) ? 6 : 1
}
