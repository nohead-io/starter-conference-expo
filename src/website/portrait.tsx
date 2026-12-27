import type { Image } from "@/lib/content"
import type { Ink } from "@/lib/programme"
import { Picture } from "./picture"
import styles from "./portrait.module.css"

interface Props {
  photo: Image | null
  ink: Ink | "both"
  sizes: string
  priority?: boolean
  /** Prints both inks side by side, overlapping, instead of the green they make together. */
  overprint?: boolean
}

/** A speaker's photo, printed in the ink of the day they speak. */
export function Portrait({ photo, ink, sizes, priority, overprint }: Props) {
  return (
    <span className={`${styles.portrait} ${ink === "both" && overprint ? styles.overprint : styles[ink]}`}>
      {photo && <Picture image={photo} sizes={sizes} priority={priority} />}
    </span>
  )
}
