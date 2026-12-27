import { Image } from "expo-image"
import { StyleSheet, useWindowDimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { date, dateRange, dayName, time } from "@/lib/dates"
import { daysOf, inkOf } from "@/lib/programme"
import { site } from "@/lib/site"
import { momentOf, useNow } from "./clock"
import { useConference } from "./conference"
import { Announcements, News } from "./announcements"
import { useNews } from "./news"
import { Head, ios, Printed, Screen, Stale } from "./screen"
import { SessionRow } from "./sessions"
import { useSaved } from "./bookmarks"
import { Text } from "./text"
import { gutter } from "./theme"

/** What's on now, what's next, and what has been announced. Before the conference and after it, its map instead. */
export default function Home() {
  const { sessions, announcements } = useConference()
  const at = useNow()
  const news = useNews(at)
  const today = date(at)
  const { on, next, started } = momentOf(sessions, at)
  const saved = useSaved()
  const mine = sessions
    .filter(
      (session) => saved.has(session.id) && Date.parse(session.starts_at) > at && !next.includes(session)
    )
    .slice(0, 3)
  const over = started && !on.length && !next.length
  const starts = next[0]?.starts_at
  /** "Next, at 10:45", or with the day when it isn't today. */
  const when = starts && `${date(starts) === today ? "at" : `${dayName(starts)} at`} ${time(starts)}`

  return (
    <Screen>
      {started && !over ? (
        <Head ink={inkOf(daysOf(sessions), (on[0] ?? next[0])!.slug)}>
          <Text kind="poster">{on.length ? "Now" : "Next"}</Text>
          <Text kind="lead">
            {on.length ? `${dayName(at)}, ${time(at)}` : `${dayName(starts!)}, ${time(starts!)}`}
          </Text>
        </Head>
      ) : (
        <Cover over={over} />
      )}
      <Stale />
      <News announcements={news} />
      {on.map((session) => (
        <SessionRow key={session.id} session={session} />
      ))}
      {(on.length > 0 || !started) && next.length > 0 && (
        <Text kind="headline" style={styles.heading}>
          {started ? "Next" : "First"}, {when}
        </Text>
      )}
      {next.map((session) => (
        <SessionRow key={session.id} session={session} />
      ))}
      {mine.length > 0 && (
        <>
          <Text kind="headline" style={styles.heading}>
            Then, from your saved sessions
          </Text>
          {mine.map((session) => (
            <SessionRow key={session.id} session={session} />
          ))}
        </>
      )}
      <Announcements announcements={announcements} />
    </Screen>
  )
}

/** The mouth of the Douro in the conference's inks, as on the website's first page. */
function Cover({ over }: { over: boolean }) {
  const { sessions } = useConference()
  const { top } = useSafeAreaInsets()
  const window = useWindowDimensions()
  const height = Math.min(window.width / 0.86, window.height * 0.62)
  return (
    <>
      <Printed ink="yellow" first style={[styles.cover, { height, marginTop: ios ? -top : 0 }]}>
        <Image
          source={require("../../assets/chart.webp")}
          style={StyleSheet.absoluteFill}
          contentPosition="top left"
          accessible
          accessibilityLabel="An 1832 map of the mouth of the Douro, printed in three inks: the land in yellow, the water in sea green, and the sandbanks where both inks fall."
        />
        <Text kind="poster">{site.name.replace(" ", "\n")}</Text>
      </Printed>
      <Printed ink="yellow" style={styles.facts}>
        <Text kind="lead">{over ? "It’s over for this year. The programme stays here." : site.tagline}</Text>
        <Text kind="strong">
          {sessions.length > 0 && dateRange(daysOf(sessions).map((day) => day.start)) + "\n"}
          {site.venue}, {site.city}
        </Text>
      </Printed>
    </>
  )
}

const styles = StyleSheet.create({
  cover: { justifyContent: "flex-end", paddingVertical: gutter },
  facts: { gap: 10, paddingVertical: gutter },
  heading: { marginTop: 34, marginBottom: 12, marginHorizontal: gutter },
})
