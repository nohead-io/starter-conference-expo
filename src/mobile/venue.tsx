import { Image } from "expo-image"
import { Link } from "expo-router"
import type { ReactNode } from "react"
import { StyleSheet, View } from "react-native"
import { site } from "@/lib/site"
import { useConference } from "./conference"
import { Head, Screen } from "./screen"
import { Text, useSurface } from "./text"
import { gutter } from "./theme"

/** Finding the way once you're there, then how to get there. Written in code, as the website's venue page is. */
export default function Venue() {
  const { rooms } = useConference()
  return (
    <Screen>
      <Head ink="yellow">
        <Text kind="poster">{site.venue.replace(" ", "\n")}</Text>
        <Text kind="lead">Doors open at 9:00 on both days.</Text>
      </Head>
      <Image
        source={require("../../public/images/venue-plan.webp")}
        style={styles.plan}
        accessible
        accessibilityLabel="A hand-coloured 1892 plan of Massarelos in Porto, with pink houses, small gardens, and a tree-lined river road beside the blue edge of the Douro."
      />

      <Text kind="headline" style={styles.heading}>
        Rooms
      </Text>
      {rooms.map((room) => (
        <Entry key={room.slug} title={room.name}>
          {room.directions}
        </Entry>
      ))}
      <Entry title="Access">
        Everything but the Drying Loft is on the ground floor, without steps. If you can’t use the stairs and
        want a session in the loft, write to us before you come and we’ll move it downstairs. There’s an
        induction loop in the Press Hall.
      </Entry>

      <Text kind="headline" style={styles.heading}>
        Getting here
      </Text>
      <Entry title="From the airport">
        Take the metro, line E, to Casa da Música. It’s about 25 minutes on foot from there, downhill towards
        the river.
      </Entry>
      <Entry title="From the centre">
        Tram 1 and bus 500 stop at the Tram Museum in Massarelos. The tram can’t take wheelchairs. On foot,
        the riverside takes about half an hour and is flat.
      </Entry>
      <Entry title="By car">Please don’t. The streets are narrow and there’s nowhere to park.</Entry>

      <Text kind="headline" style={styles.heading}>
        Good to know
      </Text>
      <Entry title="Workshops">
        They have twenty places each. The lists are on paper, by the doors to the yard, and open when the
        doors do on the morning of the workshop.
      </Entry>
      <Entry title="The language">
        It’s English. Olímpia and Albertina speak in Portuguese and Amparo in Galician, with an interpreter
        beside them.
      </Entry>
      <Entry title="Being here">
        Be kind, and let people finish. If someone makes you or anyone else uncomfortable, tell a volunteer
        with a yellow badge. They’ll deal with it straight away, and you don’t have to explain it twice.
      </Entry>
      <Entry title="Anything else">
        Write to{" "}
        <Link href={`mailto:${site.email}`} style={styles.link}>
          {site.email}
        </Link>
        .
      </Entry>
      {/* For your own conference, take this out. */}
      <Entry title="What’s invented">
        {site.name}, its venue and its speakers. They’re the demo content of a{" "}
        <Link href="https://github.com/nohead-io/starter-conference-expo" style={styles.link}>
          starter
        </Link>{" "}
        for{" "}
        <Link href="https://nohead.io" style={styles.link}>
          Nohead
        </Link>
        . The history is real, and the portraits are AI-generated.
      </Entry>
    </Screen>
  )
}

function Entry({ title, children }: { title: string; children: ReactNode }) {
  const colors = useSurface()
  return (
    <View style={[styles.entry, { borderColor: colors.text }]}>
      <Text kind="title" accessibilityRole="header">
        {title}
      </Text>
      <Text>{children}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  plan: { width: "100%", aspectRatio: 1.5 },
  heading: { marginTop: 34, marginBottom: 12, marginHorizontal: gutter },
  entry: { gap: 4, marginHorizontal: gutter, paddingTop: 12, paddingBottom: 16, borderTopWidth: 2 },
  link: { textDecorationLine: "underline" },
})
