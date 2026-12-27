import styles from "./lockup.module.css"

/**
 * The conference's name as two lines cut to one width, which --width sets. For
 * another name, change the two sizes in lockup.module.css as well.
 */
export function Lockup() {
  return (
    <span className={styles.lockup}>
      <span>Small</span> <span>Corrections</span>
    </span>
  )
}
