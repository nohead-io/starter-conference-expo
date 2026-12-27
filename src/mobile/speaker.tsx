import { Link, useLocalSearchParams } from "expo-router"
import { StyleSheet, useWindowDimensions, View } from "react-native"
import { dayName } from "@/lib/dates"
import { daysOf, inkOfSpeaker } from "@/lib/programme"
import { useConference } from "./conference"
import NotFound from "./not-found"
import { Portrait } from "./portrait"
import { Screen } from "./screen"
import { SessionRow } from "./sessions"
import { Text } from "./text"
import { gutter } from "./theme"

export default function SpeakerScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { sessions, speakers } = useConference()
  // On a tablet, or a phone on its side, a portrait as wide as the screen would push the name off it.
  const wide = useWindowDimensions().width >= 600
  const speaker = speakers.find((speaker) => speaker.slug === slug)
  if (!speaker) return <NotFound />
  const theirs = sessions.filter((session) => session.speakers.some((other) => other.slug === slug))
  return (
    <Screen paper>
      {/* Another key, as for a session's row, or iOS keeps the old line breaks when the phone is turned. */}
      <View key={String(wide)} style={wide && styles.beside}>
        <Portrait
          photo={speaker.photo}
          ink={inkOfSpeaker(daysOf(sessions), slug)}
          style={wide ? styles.aside : styles.portrait}
        />
        <View style={[styles.body, wide && styles.rest]}>
          <Text kind="poster">{speaker.name.replaceAll(" ", "\n")}</Text>
          <Text kind="lead">{speaker.role}</Text>
          <Text>{speaker.bio}</Text>
          {speaker.website && (
            <Link href={speaker.website as `https://${string}`} asChild>
              <Text kind="strong" accessibilityRole="link" style={styles.link}>
                {new URL(speaker.website).hostname.replace(/^www\./, "")}
              </Text>
            </Link>
          )}
        </View>
      </View>
      {theirs.map((session) => (
        <View key={session.id}>
          <Text kind="headline" style={styles.day}>
            {dayName(session.starts_at)}
          </Text>
          <SessionRow session={session} />
        </View>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  portrait: { aspectRatio: 1.1 },
  beside: { flexDirection: "row", alignItems: "flex-start" },
  aside: { width: "38%", maxWidth: 360, marginLeft: gutter, marginTop: gutter },
  rest: { flex: 1 },
  body: { gap: 14, padding: gutter, paddingTop: 24 },
  link: { textDecorationLine: "underline" },
  day: { marginHorizontal: gutter, marginTop: 20, marginBottom: 10 },
})
