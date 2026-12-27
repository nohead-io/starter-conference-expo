import { readAnnouncements, readSessions, readSpeakers } from "@/lib/content"
import { daysOf } from "@/lib/programme"

export { default } from "#screens/home"

export async function loader() {
  const [sessions, speakers, announcements] = await Promise.all([
    readSessions(),
    readSpeakers(),
    readAnnouncements(),
  ])
  return { days: daysOf(sessions), speakers, announcements }
}
