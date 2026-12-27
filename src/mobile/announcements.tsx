import { StyleSheet, useWindowDimensions, View } from "react-native"
import type { Announcement } from "@/lib/content"
import { longDate, time } from "@/lib/dates"
import { isBreak } from "@/lib/programme"
import { useConference } from "./conference"
import { Notify, useCanNotify } from "./push"
import { Tap } from "./tap"
import { Text, useSurface } from "./text"
import { gutter } from "./theme"

/** An announcement on its own, with its number in the corner, as on the website. */
export function Notice({ announcement: { number, title, body } }: { announcement: Announcement }) {
  const colors = useSurface()
  return (
    <View style={[styles.notice, { borderColor: colors.text }]}>
      <Text kind="title" color="change" accessibilityRole="header">
        {title}
      </Text>
      {body && <Text>{body}</Text>}
      <Text
        kind="poster"
        color="change"
        accessibilityRole="text"
        accessibilityLabel={`Announcement number ${number}`}
      >
        {number}
      </Text>
    </View>
  )
}

/** What's news today: the newest in full, and the others by their titles, as all of them are further down. */
export function News({ announcements }: { announcements: Announcement[] }) {
  if (!announcements.length) return null
  return (
    <View style={styles.news}>
      {announcements.map((announcement, i) => (
        <Row key={announcement.id} announcement={announcement} as={i === 0 ? "latest" : "title"} />
      ))}
    </View>
  )
}

/** Every announcement, the newest first. */
export function Announcements({ announcements }: { announcements: Announcement[] }) {
  const canNotify = useCanNotify()
  if (!announcements.length && !canNotify) return null
  return (
    <>
      <Text kind="headline" style={styles.heading}>
        Announcements
      </Text>
      {canNotify && <Notify />}
      {announcements.toReversed().map((announcement) => (
        <Row key={announcement.id} announcement={announcement} />
      ))}
    </>
  )
}

/** An announcement in a list. One about a session opens it, if it has a page: breaks have none. */
function Row({ announcement, as }: { announcement: Announcement; as?: "latest" | "title" }) {
  const colors = useSurface()
  // With large text, the number goes above the title, as a session's times do.
  const stacked = useWindowDimensions().fontScale > 1.35
  const { number, title, body, posted_at } = announcement
  const { sessions } = useConference()
  const session = sessions.find((session) => session.slug === announcement.session && !isBreak(session))
  const text = (
    <>
      <Text kind="title" color="change" style={styles.number} accessibilityLabel={`Number ${number}`}>
        {number}
      </Text>
      <View style={stacked ? styles.below : styles.what}>
        <Text kind="title" color={as ? "change" : "text"}>
          {title}
        </Text>
        {body && as !== "title" && <Text>{body}</Text>}
        {!as && (
          <Text color="soft">
            {longDate(posted_at)}, {time(posted_at)}
          </Text>
        )}
      </View>
    </>
  )
  return (
    // As with a session's row: another key, or iOS keeps the old line breaks.
    <View key={String(stacked)} style={[styles.row, { borderColor: colors.text }]}>
      {session ? (
        <Tap href={`/programme/${session.slug}`} inside={!stacked && styles.beside}>
          {text}
        </Tap>
      ) : (
        <View accessible style={!stacked && styles.beside}>
          {text}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  notice: { gap: 10, paddingTop: 16, borderTopWidth: 2 },
  news: { paddingTop: 18 },
  heading: { marginTop: 44, marginBottom: 12, marginHorizontal: gutter },
  row: { marginHorizontal: gutter, paddingTop: 14, paddingBottom: 18, borderTopWidth: 2 },
  beside: { flexDirection: "row" },
  number: { minWidth: 62, paddingRight: 12 },
  what: { flex: 1, gap: 6 },
  below: { gap: 6 },
})
