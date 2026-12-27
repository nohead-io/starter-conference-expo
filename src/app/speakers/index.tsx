import { readSessions, readSpeakers } from "@/lib/content"
import { daysOf, inkOfSpeaker } from "@/lib/programme"

export { default } from "#screens/speakers"

export async function loader() {
  const [sessions, speakers] = await Promise.all([readSessions(), readSpeakers()])
  const days = daysOf(sessions)
  return speakers.map((speaker) => ({ ...speaker, ink: inkOfSpeaker(days, speaker.slug) }))
}
