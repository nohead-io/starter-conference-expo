import { StyleSheet } from "react-native"
import { dayName, dayNumber } from "@/lib/dates"
import { daysOf, overlap, type Day } from "@/lib/programme"
import { useSaved } from "./bookmarks"
import { useConference, useCopy } from "./conference"
import { Head, Printed, Screen, Stale } from "./screen"
import { SessionRow } from "./sessions"
import { Text } from "./text"

/** Someone's own programme: the sessions they saved, and which of those they can't both see. */
export default function Saved() {
  const { sessions } = useConference()
  const { failed } = useCopy()
  const saved = useSaved()
  const days = daysOf(sessions)
    .map((day) => ({ ...day, sessions: day.sessions.filter((session) => saved.has(session.id)) }))
    .filter((day) => day.sessions.length > 0)

  return (
    <Screen>
      <Head ink={days[0]?.ink ?? "yellow"}>
        <Text kind="poster">Saved</Text>
        {!days.length && (
          <Text kind="lead">
            Nothing yet. Tap the bookmark beside a session to save it. What you save stays on this phone.
          </Text>
        )}
      </Head>
      <Stale />
      {days.map((day, i) => (
        <SavedDay key={day.id} day={day} first={i === 0 && !failed} />
      ))}
    </Screen>
  )
}

/** A day's sessions. The first one goes on in the ink of the title, unless the note about the copy is between them. */
function SavedDay({ day, first }: { day: Day; first: boolean }) {
  const going = day.sessions.filter((session) => !session.cancelled)
  return (
    <>
      <Printed ink={day.ink} style={[styles.day, first && styles.first]}>
        <Text kind="headline">
          {dayName(day.start)} {dayNumber(day.start)}
        </Text>
      </Printed>
      {day.sessions.map((session) => {
        const clashes = going.filter((other) => other !== session && overlap(other, session))
        const note =
          clashes.length && !session.cancelled
            ? `Overlaps with ${clashes.map((other) => other.title).join(", and ")}`
            : undefined
        return <SessionRow key={session.id} session={session} note={note} />
      })}
    </>
  )
}

const styles = StyleSheet.create({
  day: { marginTop: 30, paddingTop: 16, paddingBottom: 8 },
  first: { marginTop: 0, paddingTop: 0 },
})
