import { useLoaderData } from "expo-router"
import type { loader } from "@/app/programme/[slug]"
import { longDate } from "@/lib/dates"
import { A } from "./a"
import { JsonLd, sessionEvent } from "./json-ld"
import { Meta } from "./meta"
import NotFound from "./not-found"
import { Picture } from "./picture"
import { Portrait } from "./portrait"
import styles from "./session.module.css"
import { RunningOrder, Times } from "./sessions"

export default function SessionPage() {
  const data = useLoaderData<typeof loader>()
  if (!data) return <NotFound />
  const { session, description, ink, announcements, questions, sameTime } = data
  return (
    <>
      <Meta
        title={session.title}
        description={session.summary}
        path={`/programme/${session.slug}`}
        image={session.image}
      />
      <JsonLd data={sessionEvent(session)} />
      <article>
        <div className={`${styles.head} ${styles[ink]}`}>
          <h1>{session.cancelled ? <s>{session.title}</s> : session.title}</h1>
          <p className={styles.summary}>{session.summary}</p>
          <div className={styles.slip}>
            {session.cancelled && <p className={styles.cancelled}>Cancelled</p>}
            <p>
              {session.type === "Social" ? "Everyone" : session.type}
              <b>
                {longDate(session.starts_at)}
                <br />
                <Times session={session} />
              </b>
            </p>
            <p>
              Room
              <b>
                {session.room ? (
                  <a href={`/venue#${session.room.slug}`}>{session.room.name}</a>
                ) : (
                  "To be announced"
                )}
              </b>
            </p>
            {announcements.map((announcement) => (
              <div key={announcement.number} className={styles.announcement}>
                <h2>{announcement.title}</h2>
                {announcement.body && <p>{announcement.body}</p>}
                <p>
                  <span className="hidden">Announcement number </span>
                  {announcement.number}
                </p>
              </div>
            ))}
          </div>
        </div>
        {session.image && <Picture className={styles.picture} image={session.image} sizes="100vw" priority />}
        <div className={styles.body}>
          {description && <div className="prose" dangerouslySetInnerHTML={{ __html: description }} />}
          {session.speakers.length > 0 && (
            <ul>
              {session.speakers.map((speaker) => (
                <li key={speaker.slug}>
                  <A href={`/speakers/${speaker.slug}`}>
                    <Portrait photo={speaker.photo} ink={ink} sizes="20rem" />
                    <b>{speaker.name}</b>
                  </A>
                  {speaker.role}
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
      {questions.length > 0 && (
        <section className={styles.questions}>
          <h2>Questions</h2>
          {questions.map(({ question, name }) => (
            <blockquote key={question}>
              <p>{question}</p>
              {name && <footer>{name}</footer>}
            </blockquote>
          ))}
        </section>
      )}
      {sameTime.length > 0 && (
        <section className={styles.sameTime}>
          <h2>On at the same time</h2>
          <RunningOrder sessions={sameTime} rooms />
        </section>
      )}
    </>
  )
}
