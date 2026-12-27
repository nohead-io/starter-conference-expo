import type { Announcement, Session } from "@/lib/content"
import { time } from "@/lib/dates"
import { names } from "@/lib/programme"
import { A } from "./a"
import styles from "./sessions.module.css"

/** 9:45–10:30 */
export function Times({ session }: { session: Session }) {
  return (
    <span className={styles.times}>
      <time dateTime={session.starts_at}>{time(session.starts_at)}</time>–
      <time dateTime={session.ends_at}>{time(session.ends_at)}</time>
    </span>
  )
}

/** What has changed about a session: an announcement, by its number. */
export function Change({ announcement }: { announcement: Announcement }) {
  return (
    <p className={styles.change}>
      <span className="hidden">Announcement </span>
      {announcement.number} <span className={styles.changeTitle}>{announcement.title}</span>
    </p>
  )
}

/** A running order: each session's time, title, and who or where. */
export function RunningOrder({ sessions, rooms }: { sessions: Session[]; rooms?: boolean }) {
  return (
    <ol className={styles.list}>
      {sessions.map((session) => (
        <li key={session.slug}>
          <time dateTime={session.starts_at}>{time(session.starts_at)}</time>
          <A href={`/programme/${session.slug}`}>
            {session.cancelled ? <s>{session.title}</s> : session.title}
          </A>
          <span>
            {[session.cancelled && "Cancelled", names(session.speakers), rooms && session.room?.name]
              .filter(Boolean)
              .join(", ")}
          </span>
        </li>
      ))}
    </ol>
  )
}
