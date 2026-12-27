import { createContext, use } from "react"
import { StyleSheet, Text as NativeText, type TextProps } from "react-native"
import { onBlock, onInk, useColors } from "./theme"

type Kind = keyof typeof styles

interface Props extends TextProps {
  /** `poster` for a screen's title, `title` for a session's or a section's. */
  kind?: Kind
  color?: "text" | "soft" | "change"
}

const Surface = createContext<typeof onInk | null>(null)

/** Text inside it is printed on an ink, not on the paper. */
export const OnInk = ({ children }: { children: React.ReactNode }) => (
  <Surface value={onInk}>{children}</Surface>
)

/** Text inside it is on the dark block. */
export const OnBlock = ({ children }: { children: React.ReactNode }) => (
  <Surface value={onBlock}>{children}</Surface>
)

/** The colours of whatever is underneath: an ink or the paper. */
export function useSurface() {
  const colors = useColors()
  return use(Surface) ?? colors
}

export function Text({ kind = "body", color = "text", style, ...props }: Props) {
  const colors = useSurface()
  const large = kind === "poster" || kind === "headline"
  return (
    <NativeText
      accessibilityRole={large ? "header" : undefined}
      // Large type is large already: it grows with the phone's text size, but not off the screen.
      maxFontSizeMultiplier={large ? 1.25 : undefined}
      {...props}
      style={[styles[kind], { color: colors[color] }, style]}
    />
  )
}

// Its lines are set tighter than its letters are tall: without `overflow`, Android cuts off the last one's tails.
const display = { fontFamily: "AnekLatin-Display", includeFontPadding: false, overflow: "visible" } as const

const styles = StyleSheet.create({
  poster: { ...display, fontSize: 72, lineHeight: 66, letterSpacing: -2.2 },
  headline: { ...display, fontSize: 38, lineHeight: 37, letterSpacing: -0.9 },
  title: { ...display, fontSize: 23, lineHeight: 25, letterSpacing: -0.4 },
  lead: { fontFamily: "AnekLatin-TextBold", fontSize: 20, lineHeight: 25 },
  body: { fontFamily: "AnekLatin-Text", fontSize: 17, lineHeight: 25 },
  strong: { fontFamily: "AnekLatin-TextBold", fontSize: 17, lineHeight: 23 },
})
