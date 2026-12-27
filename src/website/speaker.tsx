import { useLoaderData } from "expo-router"
import type { CSSProperties } from "react"
import type { loader } from "@/app/speakers/[slug]"
import { dayName, dayNumber } from "@/lib/dates"
import { A } from "./a"
import { Meta } from "./meta"
import NotFound from "./not-found"
import { Picture } from "./picture"
import { Portrait } from "./portrait"
import { Times } from "./sessions"
import styles from "./speaker.module.css"

export default function SpeakerPage() {
  const data = useLoaderData<typeof loader>()
  if (!data) return <NotFound />
  const { speaker, ink, sessions } = data
  // A long word in a name makes the whole name smaller, so that it fits.
  const longest = Math.max(...speaker.name.split(/\s+/).map((word) => word.length))
  return (
    <>
      <Meta
        title={speaker.name}
        description={`${speaker.role}. ${speaker.bio}`}
        path={`/speakers/${speaker.slug}`}
        image={speaker.photo}
      />
      <article>
        <div className={styles.head}>
          <Portrait
            photo={speaker.photo}
            ink={ink}
            sizes="(min-width: 60rem) 46vw, 100vw"
            priority
            overprint
          />
          <h1 style={{ "--longest": Math.max(longest, 6) } as CSSProperties}>{speaker.name}</h1>
        </div>
        <div className={styles.bio}>
          <p className={styles.role}>{speaker.role}</p>
          <div>
            <p>{speaker.bio}</p>
            {speaker.website && (
              <p>
                <a href={speaker.website} rel="nofollow">
                  {new URL(speaker.website).host.replace(/^www\./, "")}
                </a>
              </p>
            )}
          </div>
        </div>
      </article>
      <section className={styles.sessions} aria-label={`${speaker.name}’s sessions`}>
        {sessions.map((session) => (
          <article key={session.slug} className={styles[session.ink]}>
            <div>
              <p>
                {dayName(session.starts_at)} {dayNumber(session.starts_at)}, <Times session={session} />
              </p>
              <h2>
                <A href={`/programme/${session.slug}`}>
                  {session.cancelled ? <s>{session.title}</s> : session.title}
                </A>
              </h2>
              <p>{session.summary}</p>
              <p>
                {session.cancelled
                  ? "Cancelled"
                  : [session.type, session.room?.name].filter(Boolean).join(", ")}
              </p>
            </div>
            {session.image && <Picture image={session.image} sizes="(min-width: 60rem) 58vw, 100vw" />}
          </article>
        ))}
      </section>
    </>
  )
}
