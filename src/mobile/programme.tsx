import { useMemo, useState } from "react"
import { Pressable, StyleSheet, TextInput, View } from "react-native"
import { date, dayName, dayNumber } from "@/lib/dates"
import { daysOf, type Day } from "@/lib/programme"
import { useNow } from "./clock"
import { useConference } from "./conference"
import { Head, Screen, Stale } from "./screen"
import { search } from "./search"
import { SessionRow } from "./sessions"
import { Text } from "./text"
import { darkest, gutter, inks, light } from "./theme"

export default function Programme() {
  const { sessions } = useConference()
  const days = useMemo(() => daysOf(sessions), [sessions])
  const today = date(useNow())
  /** The day someone chose, and when: the next morning it opens on that day again. */
  const [choice, setChoice] = useState<{ id: string; on: string }>()
  const [query, setQuery] = useState("")
  const day =
    days.find((day) => choice?.on === today && day.id === choice.id) ??
    days.find((day) => date(day.start) === today) ??
    days[0]
  const found = query.trim() ? daysOf(search(sessions, query)) : null

  return (
    <Screen ink={day?.ink ?? "yellow"}>
      <Head ink={day?.ink ?? "yellow"}>
        <Text kind="poster" adjustsFontSizeToFit numberOfLines={1}>
          Programme
        </Text>
        {day ? (
          <>
            <TextInput
              accessibilityLabel="Search the programme"
              placeholder="Title, speaker or room"
              placeholderTextColor={light.soft}
              onChangeText={setQuery}
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
              selectionColor={darkest}
              style={styles.search}
            />
            {!found && <DayButtons days={days} day={day} onChoose={(id) => setChoice({ id, on: today })} />}
          </>
        ) : (
          <Text kind="lead">There are no sessions yet.</Text>
        )}
      </Head>
      <Stale />
      {found ? (
        <Found days={found} />
      ) : (
        day?.sessions.map((session) => <SessionRow key={session.id} session={session} />)
      )}
    </Screen>
  )
}

function DayButtons({ days, day, onChoose }: { days: Day[]; day: Day; onChoose: (id: string) => void }) {
  return (
    <View style={styles.days}>
      {days.map(({ id, start }) => {
        const selected = id === day.id
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChoose(id)}
            style={[styles.day, selected && styles.selected]}
          >
            <Text kind="title" style={selected && styles.selectedText}>
              {dayName(start)} {dayNumber(start)}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function Found({ days }: { days: Day[] }) {
  if (!days.length) return <Text style={styles.nothing}>Nothing in the programme matches that.</Text>
  return days.map((day) => (
    <View key={day.id}>
      <Text kind="headline" style={styles.heading}>
        {dayName(day.start)} {dayNumber(day.start)}
      </Text>
      {day.sessions.map((session) => (
        <SessionRow key={session.id} session={session} />
      ))}
    </View>
  ))
}

const styles = StyleSheet.create({
  search: {
    paddingHorizontal: 12,
    paddingTop: 13,
    paddingBottom: 10,
    backgroundColor: "#fff",
    color: darkest,
    fontFamily: "AnekLatin-Text",
    fontSize: 18,
  },
  days: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  day: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    borderWidth: 2,
    borderColor: darkest,
  },
  selected: { backgroundColor: darkest },
  selectedText: { color: inks.yellow },
  heading: { marginTop: 18, marginBottom: 10, marginHorizontal: gutter },
  nothing: { marginHorizontal: gutter, marginTop: 8 },
})
