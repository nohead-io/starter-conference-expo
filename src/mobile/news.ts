import { useIsFocused } from "expo-router"
import { useEffect } from "react"
import type { Announcement } from "@/lib/content"
import { date } from "@/lib/dates"
import { now } from "./clock"
import { useConference } from "./conference"
import { createStore, keep, kept } from "./store"

const KEY = "news"

/** When each announcement was first on this phone's screen, in milliseconds, by its ID. Nothing before the first time. */
const store = createStore(kept<Record<string, number>>(KEY))

/** How many announcements have come since someone last looked, for the badge on the Now tab. */
export function useUnseen() {
  const { announcements } = useConference()
  const seen = store.use() ?? {}
  return announcements.filter(({ id }) => seen[id] === undefined).length
}

/**
 * The announcements that are news today, the newest first: posted today, or
 * first seen today, such as a change from the evening before. For the screen
 * that shows them, as it also notes that they've been seen.
 */
export function useNews(at: number): Announcement[] {
  const { announcements } = useConference()
  const focused = useIsFocused()
  const seen = store.use()
  useEffect(() => {
    const before = store.get()
    if (!focused || (before && announcements.every(({ id }) => before[id] !== undefined))) return
    // The first time the app is opened, what's there already isn't news.
    const first = before ? now() : 0
    const seen = Object.fromEntries(announcements.map(({ id }) => [id, before?.[id] ?? first]))
    store.set(seen)
    keep(KEY, seen)
  }, [focused, announcements])

  const isToday = (time: string | number) => date(time) === date(at)
  return announcements
    .filter(({ id, posted_at }) => isToday(posted_at) || (seen && isToday(seen[id] ?? at)))
    .toReversed()
}
