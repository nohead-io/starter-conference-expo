import { StyleSheet, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { Speaker } from "@/lib/content"
import { daysOf, inkOfSpeaker, type Day } from "@/lib/programme"
import { useConference } from "./conference"
import { Portrait } from "./portrait"
import { Head, Screen } from "./screen"
import { Tap } from "./tap"
import { Text } from "./text"
import { gutter } from "./theme"

const GAP = 14

export default function Speakers() {
  const { sessions, speakers } = useConference()
  const days = daysOf(sessions)
  return (
    <Screen>
      <Head ink="sea">
        <Text kind="poster" adjustsFontSizeToFit numberOfLines={1}>
          Speakers
        </Text>
      </Head>
      <View style={styles.grid}>
        {speakers.map((speaker) => (
          <Card key={speaker.slug} speaker={speaker} days={days} />
        ))}
      </View>
    </Screen>
  )
}

/** A speaker's portrait, name and role: it opens their page. */
export function Card({
  speaker,
  days,
}: {
  speaker: Pick<Speaker, "name" | "slug" | "role" | "photo">
  days: Day[]
}) {
  // Two beside each other on a phone, more on a tablet, and fewer with large text.
  const { width: window, fontScale } = useWindowDimensions()
  const { left, right } = useSafeAreaInsets()
  const width = window - left - right
  const columns = Math.max(fontScale > 1.35 ? 1 : 2, Math.floor(width / (220 * Math.max(1, fontScale))))
  return (
    <Tap
      href={`/speakers/${speaker.slug}`}
      style={{ width: (width - 2 * gutter - (columns - 1) * GAP) / columns - 0.5 }}
    >
      <Portrait photo={speaker.photo} ink={inkOfSpeaker(days, speaker.slug)} decorative />
      <Text kind="title" style={styles.name}>
        {speaker.name}
      </Text>
      <Text style={styles.role}>{speaker.role}</Text>
    </Tap>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: GAP, rowGap: 26, padding: gutter },
  name: { marginTop: 11 },
  role: { lineHeight: 21 },
})
