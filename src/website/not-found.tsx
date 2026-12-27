import { site } from "@/lib/site"
import { A } from "./a"
import styles from "./not-found.module.css"

export default function NotFound() {
  return (
    <div className={styles.page}>
      <title>{`Not on the map · ${site.name}`}</title>
      <meta name="robots" content="noindex" />
      <h1>Not on the map</h1>
      <p>
        There’s no page here. It may have moved, or never been. Try <A href="/programme">the programme</A>.
      </p>
    </div>
  )
}
