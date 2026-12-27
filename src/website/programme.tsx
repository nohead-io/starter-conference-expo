import { useLoaderData } from "expo-router"
import type { CSSProperties } from "react"
import type { loader } from "@/app/(tabs)/programme/index"
import type { Announcement, Session } from "@/lib/content"
import { dateRange, dayName, dayNumber } from "@/lib/dates"
import { isBreak, names, type Day } from "@/lib/programme"
import { A } from "./a"
import { Meta } from "./meta"
import styles from "./programme.module.css"
import { Change, Times } from "./sessions"
import { sheetOf, type Sheet } from "./sheet"

export default function Programme() {
  const { days, announcements } = useLoaderData<typeof loader>()
  return (
    <>
      <Meta
        title="Programme"
        description={`Every talk, workshop, walk and meal, by day and room. ${dateRange(days.map((day) => day.start))}.`}
        path="/programme"
      />
      <div className={styles.head}>
        <h1>Programme</h1>
        <div>
          <p>Some of the sessions clash; we’re sorry, and we’d have trouble choosing too.</p>
          <ul>
            {days.map((day) => (
              <li key={day.id} className={styles[day.ink]}>
                <a href={`#${day.id}`}>
                  {dayName(day.start)} {dayNumber(day.start)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {days.map((day) => (
        <DaySheet key={day.id} day={day} announcements={announcements} />
      ))}
      <div className={styles.notes}>
        <p>
          <strong>Workshops</strong> have twenty places each. The lists are on paper, by the doors to the
          yard, and open when the doors do on the morning of the workshop.
        </p>
        <p>
          <strong>The language</strong> is English. Olímpia and Albertina speak in Portuguese and Amparo in
          Galician, with an interpreter beside them.
        </p>
      </div>
    </>
  )
}

/**
 * A day as a grid, with rooms across and hours down, true to time. On a phone
 * it's a list, in the same order.
 */
function DaySheet({ day, announcements }: { day: Day; announcements: Announcement[] }) {
  const { rooms, hours, slots, later } = sheetOf(day)
  const columns = rooms.map((room) => (room.busiest ? "1.7fr" : "1.1fr")).join(" ")
  return (
    <section
      className={`${styles.day} ${styles[day.ink]}`}
      id={day.id}
      style={{ "--columns": columns } as CSSProperties}
    >
      <h2>
        <span>{dayName(day.start)}</span> <b>{dayNumber(day.start)}</b>
      </h2>
      <div className={styles.rooms} aria-hidden="true">
        {rooms.map((room) => (
          <span key={room.slug}>{room.name}</span>
        ))}
      </div>
      <ol className={styles.grid}>
        {hours.map(({ hour, row }) => (
          <li
            key={hour}
            className={styles.hour}
            style={{ gridRow: row }}
            role="presentation"
            aria-hidden="true"
          >
            <span>{hour}</span>
          </li>
        ))}
        {slots.map((slot) => (
          <Slot key={slot.session.slug} slot={slot} announcements={announcements} />
        ))}
      </ol>
      {later.length > 0 && (
        <ol className={styles.later}>
          {later.map((session) => (
            <li key={session.slug}>
              <Details session={session} announcements={announcements} />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function Slot({ slot, announcements }: { slot: Sheet["slots"][number]; announcements: Announcement[] }) {
  const { session, from, to, room, clash, beside } = slot
  const style = { gridRow: `${from} / ${to}`, "--column": room + 2 } as CSSProperties
  if (isBreak(session)) {
    return (
      <li className={styles.break} style={style}>
        <Details session={session} announcements={announcements} />
      </li>
    )
  }
  const classes = [
    styles.session,
    session.type === "Keynote" && styles.keynote,
    clash && styles.clash,
    beside && styles.beside,
    // There's room for the summary from an hour up.
    to - from >= 12 && styles.long,
  ]
  return (
    <li className={classes.filter(Boolean).join(" ")} style={style}>
      <Details session={session} announcements={announcements} />
    </li>
  )
}

function Details({ session, announcements }: { session: Session; announcements: Announcement[] }) {
  const announcement = announcements.findLast((announcement) => announcement.session === session.slug)
  const type = session.type === "Talk" || session.type === "Social" || isBreak(session) ? null : session.type
  const title = session.cancelled ? <s>{session.title}</s> : session.title
  return (
    <>
      <p className={styles.when}>
        <Times session={session} /> {type && <span>{type}</span>}
      </p>
      <div className={styles.what}>
        <h3>{isBreak(session) ? title : <A href={`/programme/${session.slug}`}>{title}</A>}</h3>
        {session.cancelled && <p className={styles.cancelled}>Cancelled</p>}
        {session.speakers.length > 0 && <p>{names(session.speakers)}</p>}
        {announcement && <Change announcement={announcement} />}
        <p className={styles.room}>{session.room?.name ?? "Room to be announced"}</p>
        <p className={styles.summary}>{session.summary}</p>
      </div>
    </>
  )
}
