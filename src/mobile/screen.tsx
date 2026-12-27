import { useIsFocused } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useState, type ReactNode } from "react"
import { RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { Ink } from "@/lib/programme"
import { date, shortDate, time } from "@/lib/dates"
import { now } from "./clock"
import { refresh, useCopy } from "./conference"
import { OnInk, Text } from "./text"
import { darkest, gutter, inks, useColors } from "./theme"

export const ios = process.env.EXPO_OS === "ios"

interface Props {
  children: ReactNode
  /** Prints the whole screen on this ink. */
  ink?: Ink
  /** When it starts with paper and not with ink. */
  paper?: boolean
}

/** A screen that scrolls, and reads the conference again when it's pulled down. */
export function Screen({ children, ink, paper }: Props) {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const [pulled, setPulled] = useState(false)
  const pull = async () => {
    setPulled(true)
    await refresh()
    setPulled(false)
  }
  const page = (
    <ScrollView
      style={{ backgroundColor: ink ? inks[ink] : colors.paper }}
      contentContainerStyle={{
        paddingLeft: insets.left,
        paddingRight: insets.right,
        paddingBottom: 40 + (ios ? 0 : insets.bottom),
      }}
      // iOS keeps the content clear of the status bar and the tab bar by itself.
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={pulled}
          onRefresh={pull}
          tintColor={paper ? colors.text : darkest}
          // In front of the ink, on iOS.
          style={styles.spinner}
        />
      }
    >
      {children}
    </ScrollView>
  )
  return ink ? <OnInk>{page}</OnInk> : page
}

interface PrintedProps {
  ink: Ink
  /** When it's the first thing on the screen: the status bar then has dark text, and pulling down shows more of the ink. */
  first?: boolean
  style?: StyleProp<ViewStyle>
  children: ReactNode
}

/** A block printed on an ink, from one side of the screen to the other, with its text clear of the notch. */
export function Printed({ ink, first, style, children }: PrintedProps) {
  const { left, right } = useSafeAreaInsets()
  const focused = useIsFocused()
  const backgroundColor = inks[ink]
  const sides = {
    marginLeft: -left,
    marginRight: -right,
    paddingLeft: gutter + left,
    paddingRight: gutter + right,
  }
  return (
    <OnInk>
      {first && focused && <StatusBar style="dark" />}
      <View style={[{ backgroundColor }, sides, style]}>
        {first && ios && <View style={[styles.above, { backgroundColor }]} />}
        {children}
      </View>
    </OnInk>
  )
}

/** The top of a tab, in ink up to the screen's edge, behind the status bar. */
export function Head({ ink, children }: { ink: Ink; children: ReactNode }) {
  const { top } = useSafeAreaInsets()
  return (
    <Printed ink={ink} first style={[styles.head, { paddingTop: top + 20, marginTop: ios ? -top : 0 }]}>
      {children}
    </Printed>
  )
}

/** Says so when the programme may be out of date, because it couldn't be read again. */
export function Stale() {
  const { copy, failed } = useCopy()
  if (!failed || !copy) return null
  const { readAt } = copy
  const day = date(readAt) === date(now()) ? "" : `on ${shortDate(readAt)} `
  return (
    <Text kind="strong" accessibilityLiveRegion="polite" style={styles.stale}>
      The programme couldn’t be updated. This is how it was {day}at {time(readAt)}.
    </Text>
  )
}

const styles = StyleSheet.create({
  spinner: { zIndex: 1 },
  head: { gap: 14, paddingBottom: 18 },
  above: { position: "absolute", left: 0, right: 0, top: -1000, height: 1000 },
  stale: { paddingHorizontal: gutter, paddingVertical: 12 },
})
