import { Link, type Href } from "expo-router"
import type { ReactNode } from "react"
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native"

interface Props {
  href: Href
  style?: StyleProp<ViewStyle>
  /** For what's inside, which fades while it's pressed. */
  inside?: StyleProp<ViewStyle>
  /** When what's inside doesn't say all of it. */
  accessibilityLabel?: string
  children: ReactNode
}

/** A part of the screen that opens another one. */
export function Tap({ href, style, inside, accessibilityLabel, children }: Props) {
  return (
    <Link href={href} asChild>
      {/* A Link's child can't have a style that's a function, as a Pressable's usually is. */}
      <Pressable style={style} accessibilityLabel={accessibilityLabel}>
        {({ pressed }) => <View style={[inside, pressed && { opacity: 0.55 }]}>{children}</View>}
      </Pressable>
    </Link>
  )
}
