import { useLoaderData } from "expo-router"
import type { loader } from "@/app/(tabs)/speakers/index"
import { site } from "@/lib/site"
import { A } from "./a"
import { Meta } from "./meta"
import { Portrait } from "./portrait"
import styles from "./speakers.module.css"

export default function Speakers() {
  const speakers = useLoaderData<typeof loader>()
  return (
    <>
      <Meta title="Speakers" description={`Everyone who speaks at ${site.name}.`} path="/speakers" />
      <h1 className={styles.title}>Speakers</h1>
      <ul className={styles.list}>
        {speakers.map((speaker, i) => (
          <li key={speaker.slug}>
            <A href={`/speakers/${speaker.slug}`}>
              <Portrait
                photo={speaker.photo}
                ink={speaker.ink}
                sizes="(min-width: 60rem) 25vw, (min-width: 36rem) 34vw, 50vw"
                priority={i < 2}
              />
              <b>{speaker.name}</b>
            </A>
            {speaker.role}
          </li>
        ))}
      </ul>
    </>
  )
}
