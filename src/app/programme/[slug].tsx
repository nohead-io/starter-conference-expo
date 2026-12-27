import { readAnnouncements, readDescriptions, readQuestions, readSessions } from "@/lib/content"
import { notFound } from "@/lib/not-found"
import { daysOf, inkOf, isBreak, overlap } from "@/lib/programme"

export { default } from "#screens/session"

export async function loader(_request: unknown, params: Record<string, string | string[]>) {
  const slug = String(params.slug)
  const [sessions, descriptions, announcements, questions] = await Promise.all([
    readSessions(),
    readDescriptions(),
    readAnnouncements(),
    readQuestions(),
  ])
  const session = sessions.find((session) => session.slug === slug)
  if (!session || isBreak(session)) return notFound()
  return {
    session,
    description: descriptions.get(session.id) ?? null,
    questions: questions.filter((question) => question.session === session.id),
    ink: inkOf(daysOf(sessions), slug),
    announcements: announcements.filter((announcement) => announcement.session === slug),
    sameTime: sessions.filter(
      (other) => other !== session && !isBreak(other) && !other.cancelled && overlap(other, session)
    ),
  }
}
