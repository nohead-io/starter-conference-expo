import { useIsFocused } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  Dimensions,
  Keyboard,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from "react-native"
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
  /** When it has fields far enough down for the keyboard to cover. */
  form?: boolean
}

/** A screen that scrolls, and reads the conference again when it's pulled down. */
export function Screen({ children, ink, paper, form }: Props) {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const [pulled, setPulled] = useState(false)
  const pull = async () => {
    setPulled(true)
    await refresh()
    setPulled(false)
  }
  // Not while another screen is open on top of it, with a field of its own.
  const field = useFieldInView(useIsFocused() && Boolean(form) && ios)
  const page = (
    <ScrollView
      {...field}
      style={{ backgroundColor: ink ? inks[ink] : colors.paper }}
      contentContainerStyle={{
        paddingLeft: insets.left,
        paddingRight: insets.right,
        paddingBottom: 40 + (ios ? 0 : insets.bottom),
      }}
      // iOS keeps the content clear of the status bar and the tab bar by itself.
      contentInsetAdjustmentBehavior="automatic"
      // And clear of the keyboard, which on Android is up to AboveKeyboard. Only where it can cover a field:
      // when any keyboard opens, it also moves what's at its top up behind the status bar, on the other tabs too.
      automaticallyAdjustKeyboardInsets={form}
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
  if (ink) return <OnInk>{page}</OnInk>
  return form && !ios ? <AboveKeyboard>{page}</AboveKeyboard> : page
}

/**
 * Keeps the field someone is writing in above iOS's keyboard, all of it if it fits, also as it grows with
 * the text. By itself, a ScrollView only does so for the line they start on.
 */
function useFieldInView(on: boolean) {
  const ref = useRef<ScrollViewInstance>(null)
  const offset = useRef(0)
  const length = useRef(0)
  const show = (grown = 0) => {
    const keyboard = Keyboard.metrics()
    const input = TextInput.State.currentlyFocusedInput()
    if (!on || !keyboard || !input) return
    ref.current?.measureInWindow((_x, top) =>
      input.measureInWindow((_x, y, _width, height) => {
        const covered = y + height + 16 - keyboard.screenY
        // Not past the field's top, which may be where they're writing. If it's too tall to fit, by as
        // much as it grew, so the line they're on stays where it is.
        const by = Math.min(covered, Math.max(y - top, grown))
        if (by > 0) ref.current?.scrollTo({ y: offset.current + by, animated: !grown })
      })
    )
  }
  useEffect(() => {
    const shown = Keyboard.addListener("keyboardDidShow", () => show())
    return () => shown.remove()
  })
  return {
    ref,
    onContentSizeChange: (_width: number, height: number) => {
      const grown = height - length.current
      length.current = height
      if (grown > 0) show(grown)
    },
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      offset.current = event.nativeEvent.contentOffset.y
    },
  }
}

/** Ends the screen where Android's keyboard starts, so the field someone is writing in scrolls into view. */
function AboveKeyboard({ children }: { children: ReactNode }) {
  const [covered, setCovered] = useState(0)
  useEffect(() => {
    // Measured from its top edge: its `height` leaves out the navigation bar's.
    const shown = Keyboard.addListener("keyboardDidShow", (event) =>
      setCovered(Math.max(0, Dimensions.get("screen").height - event.endCoordinates.screenY))
    )
    const hidden = Keyboard.addListener("keyboardDidHide", () => setCovered(0))
    return () => {
      shown.remove()
      hidden.remove()
    }
  }, [])
  return <View style={[styles.fill, { paddingBottom: covered }]}>{children}</View>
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
  fill: { flex: 1 },
  spinner: { zIndex: 1 },
  head: { gap: 14, paddingBottom: 18 },
  above: { position: "absolute", left: 0, right: 0, top: -1000, height: 1000 },
  stale: { paddingHorizontal: gutter, paddingVertical: 12 },
})
