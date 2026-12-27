import type { Session } from "@/lib/content"

/** Without case or accents, so that "goncalo" finds Gonçalo. */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/**
 * The sessions that have every word. It looks through the copy on the phone,
 * which has all of the programme, so it works without a signal. For more than a
 * phone should hold, there's Nohead's search: https://docs.nohead.io/guides/public-search
 */
export function search<S extends Session>(sessions: S[], query: string) {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return sessions.filter((session) => {
    const people = session.speakers.flatMap((speaker) => [speaker.name, speaker.role])
    const text = plain(
      [session.title, session.type, session.summary, session.room?.name, ...people].join(" ")
    )
    return words.every((word) => text.includes(word))
  })
}
