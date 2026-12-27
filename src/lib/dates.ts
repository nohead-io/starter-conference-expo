/** The conference's time zone, as in the schema's `time_zone`: everyone reads its times, wherever they are. */
export const timeZone = "Europe/Lisbon"

const formatter = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, ...options })

const clock = formatter({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
const weekday = formatter({ weekday: "long" })
const dayOfMonth = formatter({ day: "numeric" })
const month = formatter({ month: "long" })
const monthAndYear = formatter({ month: "long", year: "numeric" })
const numbers = formatter({ year: "numeric", month: "2-digit", day: "2-digit" })

/** As Nohead sends it, or in milliseconds. */
type Moment = string | number

/** 9:45 */
export const time = (moment: Moment) => clock.format(new Date(moment)).replace(/^0/, "")

/** Minutes since midnight. */
export function minutes(moment: Moment) {
  const [hours, mins] = clock.format(new Date(moment)).split(":").map(Number)
  return hours! * 60 + mins!
}

/** 2027-05-14 */
export const date = (moment: Moment) => numbers.format(new Date(moment)).split("/").reverse().join("-")

/** Friday */
export const dayName = (moment: Moment) => weekday.format(new Date(moment))

/** 14 */
export const dayNumber = (moment: Moment) => dayOfMonth.format(new Date(moment))

/** 14 May */
export const shortDate = (moment: Moment) => `${dayNumber(moment)} ${month.format(new Date(moment))}`

/** Friday 14 May */
export const longDate = (moment: Moment) => `${dayName(moment)} ${shortDate(moment)}`

/** The whole conference: "Friday 14 and Saturday 15 May 2027", or "Friday 30 April to Sunday 2 May 2027". */
export function dateRange(days: string[]) {
  const first = days[0]
  const last = days.at(-1)
  if (!first || !last) return ""
  const end = `${dayName(last)} ${dayNumber(last)} ${monthAndYear.format(new Date(last))}`
  if (days.length === 1) return end
  const start = month.format(new Date(first)) === month.format(new Date(last)) ? "" : longDate(first)
  return `${start || `${dayName(first)} ${dayNumber(first)}`} ${days.length === 2 ? "and" : "to"} ${end}`
}
