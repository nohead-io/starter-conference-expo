import { Pressable, StyleSheet } from "react-native"
import { Text, useSurface } from "./text"
import { darkest, inks } from "./theme"

interface Props {
  children: string
  onPress: () => void
  busy?: boolean
}

export function Button({ children, onPress, busy }: Props) {
  const { text, paper } = useSurface()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy }}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: pressed ? inks.sea : text }]}
    >
      {({ pressed }) => (
        <Text kind="strong" style={{ color: pressed ? darkest : paper }}>
          {children}
        </Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 11,
  },
})
