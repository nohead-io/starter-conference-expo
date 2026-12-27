/** The conference's time zone, as in the schema's `time_zone`. */
export const timeZone = "Europe/Lisbon"

/**
 * How far the conference moves once it's over: a few months, so that it's well
 * ahead again, and what was posted long before it is still in the past.
 */
const STEP = { weeks: 18 }
const stepLength = Temporal.Duration.from(STEP).total({ unit: "milliseconds", relativeTo: "2027-01-01" })

const text = (time: Temporal.ZonedDateTime) =>
  time.toString({ timeZoneName: "never", smallestUnit: "second" })

/**
 * The seed files' local times (`2027-05-14T09:45`) as moments with an offset.
 * Once the conference is over, every date moves forward together by whole
 * steps, so it's coming up again, on the same weekdays and at the same hours.
 */
export function upcoming(ends: string[], now = Temporal.Now.instant()) {
  const last = ends
    .map((time) => Temporal.PlainDateTime.from(time))
    .sort(Temporal.PlainDateTime.compare)
    .at(-1)
  if (!last) throw new Error("There are no sessions in seed/.")
  const today = now.toZonedDateTimeISO(timeZone).toPlainDateTime()
  let weeks = 0
  while (Temporal.PlainDateTime.compare(last.add({ weeks }), today) <= 0) weeks += STEP.weeks
  return (time: string) => text(Temporal.PlainDateTime.from(time).add({ weeks }).toZonedDateTime(timeZone))
}

/** How many whole steps a record's date is behind the one it should have: none for a time someone has edited. */
export const stepsBehind = (date: string, target: string) =>
  Math.max(0, Math.round((Date.parse(target) - Date.parse(date)) / stepLength))

/** A record's date, moved forward by whole steps. */
export const moved = (date: string, steps: number) =>
  text(
    Temporal.Instant.from(date)
      .toZonedDateTimeISO(timeZone)
      .add({ weeks: steps * STEP.weeks })
  )
