import type { Session } from "./content"
import { date, dayName } from "./dates"

/** Each day has an ink of its own, in turn: the first is yellow and the second is sea. */
export const inks = ["yellow", "sea"] as const
export type Ink = (typeof inks)[number]

export interface Day {
  /** Its place on the programme page: /programme#friday */
  id: string
  ink: Ink
  /** When its first session starts. */
  start: string
  sessions: Session[]
}

/** The programme by day. The sessions are already in order. */
export function daysOf(sessions: Session[]): Day[] {
  const byDate = Map.groupBy(sessions, (session) => date(session.starts_at))
  return [...byDate.values()].map((day, i) => ({
    id: dayName(day[0]!.starts_at).toLowerCase(),
    ink: inks[i % inks.length]!,
    start: day[0]!.starts_at,
    sessions: day,
  }))
}

/** The ink each session is printed in: its day's. */
export const inkOf = (days: Day[], slug: string) =>
  days.find((day) => day.sessions.some((session) => session.slug === slug))?.ink ?? inks[0]

/** The ink of someone's portrait: their day's, or both inks when they speak on both days. */
export function inkOfSpeaker(days: Day[], slug: string): Ink | "both" {
  const spoken = new Set(
    days
      .filter((day) => day.sessions.some((session) => session.speakers.some((s) => s.slug === slug)))
      .map((day) => day.ink)
  )
  return spoken.size > 1 ? "both" : ([...spoken][0] ?? inks[0])
}

/** Breaks have no page of their own, and no place in search results. */
export const isBreak = (session: Session) => session.type === "Break"

export const overlap = (a: Session, b: Session) =>
  Date.parse(a.starts_at) < Date.parse(b.ends_at) && Date.parse(b.starts_at) < Date.parse(a.ends_at)

/** "Joaquim Taveira and Henrique Vilaça" */
export function names(people: { name: string }[]) {
  // Phones have no Intl.ListFormat.
  const all = people.map((person) => person.name)
  const last = all.pop() ?? ""
  return all.length ? `${all.join(", ")} and ${last}` : last
}
