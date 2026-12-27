import { StyleSheet, useWindowDimensions, View } from "react-native"
import type { Session } from "@/lib/content"
import { time } from "@/lib/dates"
import { isBreak, names } from "@/lib/programme"
import { isOn, useNow } from "./clock"
import { useConference } from "./conference"
import { Save } from "./save"
import { Tap } from "./tap"
import { Text, useSurface } from "./text"
import { gutter } from "./theme"

interface Props {
  session: Session
  /** Something to add below it, such as what it overlaps with. */
  note?: string
}

/** A session in a list: its times, title, who and where, and its bookmark. Breaks have only the text. */
export function SessionRow({ session, note }: Props) {
  const colors = useSurface()
  // With large text, the times go above the title instead of beside it.
  const stacked = useWindowDimensions().fontScale > 1.35
  const { announcements } = useConference()
  const on = isOn(session, useNow()) && !session.cancelled
  const announcement = announcements.findLast((announcement) => announcement.session === session.slug)
  const type = ["Talk", "Social", "Break"].includes(session.type) ? null : session.type
  const facts = [names(session.speakers), session.room?.name ?? "Room to be announced"].filter(Boolean)

  const text = (
    <>
      <View style={stacked ? styles.above : styles.when}>
        <Text kind="strong">{time(session.starts_at)}</Text>
        <Text>{time(session.ends_at)}</Text>
      </View>
      <View style={stacked ? styles.below : styles.what}>
        {(on || type) && <Text kind="strong">{[on && "On now", type].filter(Boolean).join(", ")}</Text>}
        <Text kind="title" style={session.cancelled && styles.cancelled}>
          {session.title}
        </Text>
        {session.cancelled && (
          <Text kind="strong" color="change">
            Cancelled
          </Text>
        )}
        {facts.map((fact) => (
          <Text key={fact}>{fact}</Text>
        ))}
        {announcement && (
          <Text kind="strong" color="change">
            {announcement.title}
          </Text>
        )}
        {note && <Text kind="strong">{note}</Text>}
      </View>
    </>
  )

  return (
    // With another key it starts again: iOS would keep the titles' old line breaks.
    <View key={String(stacked)} style={[styles.row, { borderColor: colors.text }]}>
      {isBreak(session) ? (
        <View accessible style={[styles.fill, !stacked && styles.beside]}>
          {text}
        </View>
      ) : (
        <>
          <Tap href={`/programme/${session.slug}`} style={styles.fill} inside={!stacked && styles.beside}>
            {text}
          </Tap>
          <Save session={session} />
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginHorizontal: gutter,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: 2,
  },
  fill: { flex: 1 },
  beside: { flexGrow: 1, flexDirection: "row" },
  when: { width: 62 },
  above: { flexDirection: "row", gap: 12 },
  what: { flex: 1, gap: 2 },
  below: { gap: 2 },
  cancelled: { textDecorationLine: "line-through" },
})
