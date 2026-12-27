import { Link } from "expo-router"
import { StyleSheet, View } from "react-native"
import { Screen } from "./screen"
import { Text } from "./text"
import { gutter } from "./theme"

export default function NotFound() {
  return (
    <Screen paper>
      <View style={styles.body}>
        <Text kind="poster">Not here</Text>
        <Text kind="lead">It may have left the programme since it was linked to.</Text>
        <Link href="/programme" dismissTo>
          <Text kind="strong" style={styles.link}>
            See the programme
          </Text>
        </Link>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  body: { gap: 16, padding: gutter, paddingTop: 32 },
  link: { textDecorationLine: "underline" },
})
