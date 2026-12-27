import { readSessions, readSpeakers } from "@/lib/content"
import { notFound } from "@/lib/not-found"
import { daysOf, inkOf, inkOfSpeaker } from "@/lib/programme"

export { default } from "#screens/speaker"

export async function loader(_request: unknown, params: Record<string, string | string[]>) {
  const slug = String(params.slug)
  const [sessions, speakers] = await Promise.all([readSessions(), readSpeakers()])
  const speaker = speakers.find((speaker) => speaker.slug === slug)
  if (!speaker) return notFound()
  const days = daysOf(sessions)
  return {
    speaker,
    ink: inkOfSpeaker(days, slug),
    sessions: sessions
      .filter((session) => session.speakers.some((s) => s.slug === slug))
      .map((session) => ({ ...session, ink: inkOf(days, session.slug) })),
  }
}
