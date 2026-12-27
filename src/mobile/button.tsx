import { Pressable, StyleSheet } from "react-native"
import { Text } from "./text"
import { darkest, inks } from "./theme"

export function Button({ children, onPress }: { children: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {({ pressed }) => (
        <Text kind="strong" style={{ color: pressed ? darkest : "#fff" }}>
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
    backgroundColor: darkest,
  },
  pressed: { backgroundColor: inks.sea },
})
