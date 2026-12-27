import { Image } from "expo-image"
import { Stack, useLocalSearchParams } from "expo-router"
import { StyleSheet, View } from "react-native"
import type { Announcement } from "@/lib/content"
import { longDate, time } from "@/lib/dates"
import { daysOf, inkOf, isBreak, overlap } from "@/lib/programme"
import { useConference } from "./conference"
import NotFound from "./not-found"
import { pictureSource } from "./pictures"
import { RichText } from "./rich-text"
import { Save } from "./save"
import { Printed, Screen } from "./screen"
import { SessionRow } from "./sessions"
import { Card } from "./speakers"
import { Text, useSurface } from "./text"
import { darkest, gutter, inks } from "./theme"

export default function SessionScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { sessions, rooms, announcements } = useConference()
  const session = sessions.find((session) => session.slug === slug)
  if (!session || isBreak(session)) return <NotFound />

  const days = daysOf(sessions)
  const ink = inkOf(days, slug)
  const room = rooms.find((room) => room.slug === session.room?.slug)
  const about = announcements.filter((announcement) => announcement.session === slug)
  const sameTime = sessions.filter(
    (other) => other !== session && !isBreak(other) && !other.cancelled && overlap(other, session)
  )
  return (
    <Screen>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: inks[ink] },
          // Without it, white shows behind the header while the page slides in.
          contentStyle: { backgroundColor: inks[ink] },
          headerTintColor: darkest,
          // The buttons are glass on iOS, and in dark mode it would turn them white on the ink.
          headerUserInterfaceStyle: "light",
          headerRight: () => <Save session={session} color={darkest} />,
        }}
      />
      <Printed ink={ink} first style={styles.head}>
        <Text kind="poster" style={[styles.name, session.cancelled && styles.cancelled]}>
          {session.title}
        </Text>
        {session.cancelled && (
          <Text kind="headline" color="change">
            Cancelled
          </Text>
        )}
        <Text kind="lead">{session.summary}</Text>
      </Printed>
      <View style={styles.facts}>
        <View>
          <Text kind="strong">{session.type === "Social" ? "Everyone" : session.type}</Text>
          <Text kind="headline" accessibilityRole="text">
            {longDate(session.starts_at)}
            {"\n"}
            {time(session.starts_at)}–{time(session.ends_at)}
          </Text>
        </View>
        <View>
          <Text kind="strong">Room</Text>
          <Text kind="headline" accessibilityRole="text">
            {session.room?.name ?? "To be announced"}
          </Text>
          {room && <Text style={styles.directions}>{room.directions}</Text>}
        </View>
        {about.map((announcement) => (
          <Notice key={announcement.number} {...announcement} />
        ))}
      </View>
      {session.image && (
        <Image
          source={pictureSource(session.image)}
          style={styles.picture}
          transition={150}
          accessible
          accessibilityLabel={session.image.alt}
        />
      )}
      {session.description && (
        <View style={styles.body}>
          <RichText document={session.description} />
        </View>
      )}
      {session.speakers.length > 0 && (
        <View style={styles.speakers}>
          {session.speakers.map((speaker) => (
            <Card key={speaker.slug} speaker={speaker} days={days} />
          ))}
        </View>
      )}
      {sameTime.length > 0 && (
        <>
          <Text kind="headline" style={styles.heading}>
            On at the same time
          </Text>
          {sameTime.map((other) => (
            <SessionRow key={other.id} session={other} />
          ))}
        </>
      )}
    </Screen>
  )
}

/** An announcement about the session, with its number in the corner, as on the website. */
function Notice({ number, title, body }: Pick<Announcement, "number" | "title" | "body">) {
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

const styles = StyleSheet.create({
  head: { gap: 16, paddingTop: 10, paddingBottom: 18 },
  name: { fontSize: 58, lineHeight: 53, letterSpacing: -1.8 },
  cancelled: { textDecorationLine: "line-through" },
  facts: { gap: 20, paddingHorizontal: gutter, paddingVertical: 24 },
  directions: { marginTop: 6 },
  notice: { gap: 10, paddingTop: 16, borderTopWidth: 2 },
  picture: { width: "100%", aspectRatio: 4 / 3 },
  body: { paddingHorizontal: gutter, paddingTop: 28 },
  speakers: { flexDirection: "row", flexWrap: "wrap", gap: 14, paddingHorizontal: gutter, paddingTop: 34 },
  heading: { marginTop: 40, marginBottom: 12, marginHorizontal: gutter },
})
