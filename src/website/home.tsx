import { useLoaderData } from "expo-router"
import type { loader } from "@/app/(tabs)/index"
import type { Announcement, Session, Speaker } from "@/lib/content"
import { dateRange, dayName, dayNumber, longDate, time } from "@/lib/dates"
import { inkOfSpeaker, isBreak, names, type Day } from "@/lib/programme"
import { site } from "@/lib/site"
import { A } from "./a"
import { Chart } from "./chart"
import styles from "./home.module.css"
import { conferenceEvent, JsonLd } from "./json-ld"
import { Lockup } from "./lockup"
import { Meta } from "./meta"
import { Picture } from "./picture"
import { Portrait } from "./portrait"
import { RunningOrder } from "./sessions"

export default function Home() {
  const { days, speakers, announcements } = useLoaderData<typeof loader>()
  const sessions = days.flatMap((day) => day.sessions)
  const latest = announcements.at(-1)
  /** Where a session is on the website: its page, or its day's programme when it's a break. */
  const linkTo = (slug: string) => {
    const day = days.find((day) => day.sessions.some((session) => session.slug === slug && isBreak(session)))
    return day ? `/programme#${day.id}` : `/programme/${slug}`
  }
  return (
    <>
      <Meta description={site.description} path="/" />
      <link rel="preload" as="image" href="/images/douro-lines.webp" fetchPriority="high" />
      <JsonLd data={conferenceEvent(sessions)} />

      <section className={styles.hero}>
        <Chart className={styles.chart} />
        <div>
          <h1>
            <Lockup />
          </h1>
          <p>{site.tagline}</p>
        </div>
      </section>
      <div className={styles.facts}>
        <p>{dateRange(days.map((day) => day.start))}</p>
        <p>
          <A href="/venue">
            {site.venue}, {site.city}
          </A>
        </p>
      </div>

      {latest?.session && <Notice announcement={latest} href={linkTo(latest.session)} />}

      <section className={styles.intro}>
        <p className={styles.big}>
          Every map is wrong somewhere. {site.name} is for the people who find out where: the ones who correct
          charts, repair sheets, walk boundaries, draw bus routes, and go looking for walkers who trusted a
          printed number.
        </p>
        <p>
          There are fourteen speakers over two days, in an old printworks by the river. Three workshops, one
          long walk, and supper at one table. You don’t need to make maps to come. Most people here use them.
        </p>
      </section>

      <Days days={days} />
      <Highlights sessions={sessions} />

      <section className={styles.habits}>
        <div className={styles.wrong}>
          <h2>One thing I got wrong</h2>
          <p>
            Every speaker finishes with one mistake on a map they made or trusted, and what it cost. It takes
            two or three minutes, and it’s what people talk about at lunch.
          </p>
        </div>
        <div className={styles.sheet}>
          <h2>The sheet</h2>
          <p>
            By the entrance hangs a map of the building and the streets around it, two metres high and three
            wide, drawn from memory by last year’s volunteers. If you find a mistake on it, correct it in
            magenta, and write your number in the corner afterwards. Last year we got to 94. Eleven were about
            the toilets.
          </p>
          <p className={styles.number} aria-hidden="true">
            94
          </p>
        </div>
      </section>

      <Speakers speakers={speakers} days={days} />
      <Announcements announcements={announcements} linkTo={linkTo} />
    </>
  )
}

/** The latest announcement, when it's about a session. */
function Notice({ announcement, href }: { announcement: Announcement; href: string }) {
  return (
    <aside className={styles.notice} aria-label="Latest announcement">
      <p>{announcement.number}</p>
      <div>
        <h2>
          <a href={href}>{announcement.title}</a>
        </h2>
        <p>{announcement.body}</p>
      </div>
    </aside>
  )
}

/** Each day's running order on a sheet of its own ink, and the ticket where two days overlap. */
function Days({ days }: { days: Day[] }) {
  return (
    <section
      className={`${styles.days} ${days.length === 2 ? styles.overlapping : ""}`}
      aria-label="The programme, and tickets"
    >
      {days.map((day) => (
        <div key={day.id} className={`${styles.day} ${styles[day.ink]}`}>
          <h2>
            <a href={`/programme#${day.id}`}>
              <span>{dayName(day.start)}</span> <b>{dayNumber(day.start)}</b>
            </a>
          </h2>
          <RunningOrder sessions={day.sessions.filter((session) => !isBreak(session))} />
        </div>
      ))}
      <div className={styles.tickets} id="tickets">
        <h2>
          <span>{days.length === 2 ? "Both days" : "All days"}</span> <b>{site.tickets.price}</b>
        </h2>
        <p>A ticket includes both lunches, all the coffee, and supper on Friday. There are 160.</p>
        <p>
          <a className="button" href={site.tickets.url}>
            Buy a ticket
          </a>
        </p>
        {/* For your own conference, take this out. */}
        <p>This is a demo, so the link goes nowhere.</p>
      </div>
    </section>
  )
}

/** The featured sessions with their pictures, the first one largest. */
function Highlights({ sessions }: { sessions: Session[] }) {
  const featured = sessions.filter((session) => session.featured && !isBreak(session))
  if (!featured.length) return null
  return (
    <section className={styles.highlights} aria-label="From the programme">
      {featured.map((session, i) => (
        <article key={session.slug}>
          {session.image && (
            <Picture
              image={session.image}
              sizes={
                i === 0
                  ? "100vw"
                  : i === 1
                    ? "(min-width: 60rem) 58vw, 100vw"
                    : "(min-width: 60rem) 42vw, 100vw"
              }
            />
          )}
          <div>
            <h2>
              <A href={`/programme/${session.slug}`}>
                {session.cancelled ? <s>{session.title}</s> : session.title}
              </A>
            </h2>
            <p>{session.summary}</p>
            <p className={styles.by}>
              {[
                session.cancelled && "Cancelled",
                names(session.speakers),
                `${dayName(session.starts_at)} at ${time(session.starts_at)}`,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
        </article>
      ))}
    </section>
  )
}

function Speakers({ speakers, days }: { speakers: Speaker[]; days: Day[] }) {
  const featured = speakers.filter((speaker) => speaker.featured)
  if (!featured.length) return null
  return (
    <section className={styles.speakers}>
      <h2>Speakers</h2>
      <ul>
        {featured.map((speaker) => (
          <li key={speaker.slug}>
            <A href={`/speakers/${speaker.slug}`}>
              <Portrait
                photo={speaker.photo}
                ink={inkOfSpeaker(days, speaker.slug)}
                sizes="(min-width: 60rem) 17vw, (min-width: 36rem) 34vw, 50vw"
              />
              <b>{speaker.name}</b>
            </A>
            <span>{speaker.role}</span>
          </li>
        ))}
      </ul>
      <p>
        <A href="/speakers">All {speakers.length} speakers</A>
      </p>
    </section>
  )
}

/** The announcements, as a chart lists its corrections: by number, bottom left. */
function Announcements({
  announcements,
  linkTo,
}: {
  announcements: Announcement[]
  linkTo: (slug: string) => string
}) {
  return (
    <section className={styles.announcements} id="announcements">
      <figure>
        <img
          src="/images/chart-corner.webp"
          alt="The bottom left-hand corner of an Admiralty chart of Falmouth. Under the border is printed: Small corrections inclusive to 1946, followed by years and numbers up to 1953."
          width={1840}
          height={330}
          loading="lazy"
        />
        <figcaption>
          The name is off a sea chart. Admiralty charts used to have a line at the bottom left that began
          “Small corrections”, followed by the number of every one that had been made. These are ours.
        </figcaption>
      </figure>
      <h2>Small corrections</h2>
      <ol>
        {announcements.toReversed().map((announcement) => (
          <li key={announcement.number} value={announcement.number}>
            <span>
              <span className="hidden">Announcement number </span>
              {announcement.number}
            </span>
            <div>
              <h3>
                {announcement.session ? (
                  <a href={linkTo(announcement.session)}>{announcement.title}</a>
                ) : (
                  announcement.title
                )}
              </h3>
              {announcement.body && <p>{announcement.body}</p>}
              <p>
                <time dateTime={announcement.posted_at}>
                  {longDate(announcement.posted_at)}, {time(announcement.posted_at)}
                </time>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
