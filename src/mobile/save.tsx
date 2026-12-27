import { Image } from "expo-image"
import { Pressable, StyleSheet } from "react-native"
import type { Session } from "@/lib/content"
import { toggleSaved, useSaved } from "./bookmarks"
import { useSurface } from "./text"

/** The bookmark beside a session: it saves the session, or takes it out again. */
export function Save({ session, color }: { session: Session; color?: string }) {
  const colors = useSurface()
  const saved = useSaved().has(session.id)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Save ${session.title}`}
      accessibilityState={{ selected: saved }}
      hitSlop={4}
      onPress={() => toggleSaved(session.id)}
      style={({ pressed }) => [styles.save, pressed && styles.pressed]}
    >
      <Image
        source={saved ? require("../../assets/bookmark-saved.svg") : require("../../assets/bookmark.svg")}
        style={styles.icon}
        tintColor={color ?? colors.text}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  save: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  icon: { width: 24, height: 24 },
  pressed: { opacity: 0.5 },
})
