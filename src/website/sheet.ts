import type { Session } from "@/lib/content"
import { minutes } from "@/lib/dates"
import { isBreak, overlap, type Day } from "@/lib/programme"

/** The grid's rows are five minutes each. */
const STEP = 5

export interface Sheet {
  rooms: { name: string; slug: string; busiest: boolean }[]
  hours: { hour: number; row: number }[]
  /** `room` is the session's column, from 0; `beside` is set when another session is already on there. */
  slots: { session: Session; from: number; to: number; room: number; clash: boolean; beside: boolean }[]
  /** What starts in the evening, an hour or more after everything else has ended, such as supper: listed below the grid. */
  later: Session[]
}

const NO_ROOM = { name: "Room to be announced", slug: "", order: Infinity }

/** A day as a grid: rooms across, hours down. */
export function sheetOf(day: Day): Sheet {
  // Minutes from the day's midnight; what runs past midnight goes on counting.
  const start = (session: Session) => minutes(session.starts_at)
  const end = (session: Session) =>
    start(session) + (Date.parse(session.ends_at) - Date.parse(session.starts_at)) / 60_000

  const gap = day.sessions.findIndex(
    (session, i) =>
      i > 0 &&
      start(session) >= 18 * 60 &&
      start(session) - Math.max(...day.sessions.slice(0, i).map(end)) >= 60
  )
  const main = gap === -1 ? day.sessions : day.sessions.slice(0, gap)
  const later = gap === -1 ? [] : day.sessions.slice(gap)

  const talks = main.filter((session) => !isBreak(session))
  const rooms = [
    ...new Map(talks.map(({ room }) => [(room ?? NO_ROOM).slug, room ?? NO_ROOM])).values(),
  ].sort((a, b) => a.order - b.order)
  const count = (slug: string) => talks.filter(({ room }) => (room ?? NO_ROOM).slug === slug).length
  const busiest = rooms.toSorted((a, b) => count(b.slug) - count(a.slug))[0]

  const first = Math.floor(Math.min(...main.map(start)) / 60)
  const last = Math.max(...main.map(end))
  const row = (minute: number) => Math.round((minute - first * 60) / STEP) + 2

  return {
    rooms: rooms.map(({ name, slug }) => ({ name, slug, busiest: slug === busiest?.slug })),
    hours: Array.from({ length: Math.ceil(last / 60) - first }, (_, i) => ({
      hour: (first + i) % 24,
      row: row((first + i) * 60),
    })),
    slots: main.map((session, i) => ({
      session,
      from: row(start(session)),
      to: Math.max(row(end(session)), row(start(session)) + 1),
      room: rooms.findIndex(({ slug }) => slug === (session.room ?? NO_ROOM).slug),
      clash: !isBreak(session) && talks.some((other) => other !== session && overlap(session, other)),
      beside: main
        .slice(0, i)
        .some(
          (other) => !isBreak(other) && other.room?.slug === session.room?.slug && overlap(session, other)
        ),
    })),
    later,
  }
}
