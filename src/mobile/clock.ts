import { useEffect, useState } from "react"
import type { Session } from "@/lib/content"

/**
 * To see the app as it is during the conference, start it with a time
 * from the programme to pretend it is: EXPO_PUBLIC_NOW=2027-05-14T10:50+01:00 pnpm ios
 */
const pretend = Date.parse(process.env.EXPO_PUBLIC_NOW ?? "")
const offset = Number.isNaN(pretend) ? 0 : pretend - Date.now()

export const now = () => Date.now() + offset
const minute = () => Math.floor(now() / 60_000) * 60_000

/** The time in milliseconds, to the minute, kept up to date on the screen. */
export function useNow() {
  const [time, setTime] = useState(minute)
  useEffect(() => {
    const timer = setInterval(() => setTime(minute()), 10_000)
    return () => clearInterval(timer)
  }, [])
  return time
}

export const isOn = (session: Session, at: number) =>
  Date.parse(session.starts_at) <= at && at < Date.parse(session.ends_at)

/** What's on at a time, and what starts next: every session with the next starting time. */
export function momentOf<S extends Session>(sessions: S[], at: number) {
  const going = sessions.filter((session) => !session.cancelled)
  const later = going.filter((session) => Date.parse(session.starts_at) > at)
  return {
    on: going.filter((session) => isOn(session, at)),
    next: later.filter((session) => Date.parse(session.starts_at) === Date.parse(later[0]!.starts_at)),
    started: sessions.some((session) => Date.parse(session.starts_at) <= at),
  }
}
