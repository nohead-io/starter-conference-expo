import { Image } from "expo-image"
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native"
import type { Image as Photo } from "@/lib/content"
import type { Ink } from "@/lib/programme"
import { portraitSource } from "./pictures"
import { darkest, inks } from "./theme"

/** Before Android 10, these layers would cover the photo instead of blending with it. */
const blends = Platform.OS !== "android" || Platform.Version >= 29

interface Props {
  photo: Photo | null
  ink: Ink | "both"
  /** When the name beside it says who it is. */
  decorative?: boolean
  style?: StyleProp<ViewStyle>
}

/** A speaker's photo, printed in the ink of the day they speak, as on the website. */
export function Portrait({ photo, ink, decorative, style }: Props) {
  return (
    <View style={[styles.portrait, { backgroundColor: inks[ink] }, style]}>
      {photo && (
        <>
          <View style={[styles.fill, styles.print]}>
            <Image
              source={portraitSource(photo)}
              style={styles.fill}
              contentPosition="top"
              transition={150}
              accessible={!decorative}
              accessibilityLabel={decorative ? undefined : photo.alt}
            />
            {/* Takes the photo's own colours out. */}
            {blends && <View style={[styles.fill, styles.grey]} />}
          </View>
          {/* The shadows print in the darkest colour, not in black. */}
          {blends && <View style={[styles.fill, styles.shadows]} />}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  portrait: { aspectRatio: 1, overflow: "hidden", isolation: "isolate" },
  fill: StyleSheet.absoluteFill,
  print: { isolation: "isolate", mixBlendMode: "multiply", filter: [{ brightness: 1.25 }] },
  grey: { backgroundColor: "#808080", mixBlendMode: "saturation" },
  shadows: { backgroundColor: darkest, mixBlendMode: "lighten" },
})
