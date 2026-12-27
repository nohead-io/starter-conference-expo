import { readAnnouncements, readSessions } from "@/lib/content"
import { daysOf } from "@/lib/programme"

export { default } from "#screens/programme"

export async function loader() {
  const [sessions, announcements] = await Promise.all([readSessions(), readAnnouncements()])
  return { days: daysOf(sessions), announcements }
}
