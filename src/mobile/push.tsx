// Push notifications, which are optional: README.md says how to turn them on.
// Until then, this leaves them out of the app.
import Constants from "expo-constants"
import { isRunningInExpoGo } from "expo"
import { router } from "expo-router"
import { useEffect, useState } from "react"
import { AccessibilityInfo, AppState, Linking, StyleSheet, View } from "react-native"
import { isBreak } from "@/lib/programme"
import { Button } from "./button"
import { refreshAfter, useConference } from "./conference"
import { ios } from "./screen"
import { createStore, keep, kept } from "./store"
import { Text } from "./text"
import { gutter } from "./theme"

/** The Expo project that sends them, which `eas init` writes in app.json. */
const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId

// Expo Go can't receive them, and warns about it as soon as this is imported.
const notifications: typeof import("expo-notifications") | null =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  projectId && !isRunningInExpoGo() ? require("expo-notifications") : null

const KEY = "push"
const TAPPED = "tapped"

/** This phone's address for push notifications, while someone wants them. */
const store = createStore<string | null>(kept(KEY))

function save(token: string | null) {
  store.set(token)
  keep(KEY, token)
}

/** What the server has heard since the app started. */
let told: string | undefined

/** Tells the server, in push.ts, where to send them or to stop. */
async function tell(method: "POST" | "DELETE", token: string) {
  // It may hear this and the answer get lost.
  told = undefined
  const response = await fetch("/api/push", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
    signal: AbortSignal.timeout(15_000),
  })
  // Not just any success: a Wi-Fi network's sign-in page can answer in the server's place.
  if (response.status !== 204) throw new Error(`The server answered ${response.status}.`)
  if (method === "POST") told = token
}

/** Asks Apple or Google, then Expo. Without a signal, an iPhone would wait for one, so this gives up. */
async function readToken() {
  const late = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("There's no push token yet.")), 15_000)
  )
  const { data } = await Promise.race([notifications!.getExpoPushTokenAsync({ projectId }), late])
  return data
}

/** Asks for permission, the first time. Returns whether there is one. */
async function turnOn() {
  // Android asks only once there's a channel. push.ts sends to this one, by its name.
  await notifications!.setNotificationChannelAsync("announcements", {
    name: "Announcements",
    importance: notifications!.AndroidImportance.HIGH,
  })
  const { granted } = await notifications!.requestPermissionsAsync()
  if (!granted) return false
  const token = await readToken()
  await tell("POST", token)
  save(token)
  return true
}

async function turnOff(token: string) {
  await tell("DELETE", token)
  save(null)
}

/**
 * Tells the server again each time the app starts, as the phone's address can
 * change, and the server forgets a phone that Expo couldn't reach.
 */
async function renew() {
  const before = store.get()
  if (!before) return
  const { granted } = await notifications!.getPermissionsAsync()
  // Turned off in the phone's settings since.
  if (!granted) return turnOff(before)
  const token = await readToken()
  // Told already, or turned off in the meantime.
  if (token === told || store.get() !== before) return
  await tell("POST", token)
  if (store.get() === before) save(token)
}

/** Whether this app and your server can both do it. */
export function useCanNotify() {
  const { notifying } = useConference()
  return notifying && notifications !== null
}

/** Asks whether to send announcements to this phone. */
export function Notify() {
  const token = store.use()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<keyof typeof PROBLEMS>()

  const change = async () => {
    if (busy) return
    setBusy(true)
    setProblem(undefined)
    let problem: keyof typeof PROBLEMS | undefined
    try {
      if (token) await turnOff(token)
      else if (!(await turnOn())) problem = "blocked"
    } catch (error) {
      console.warn("Couldn't change the notifications:", error)
      problem = "failed"
    }
    setProblem(problem)
    setBusy(false)
    // Android reads the outcome out by itself, as a live region.
    if (ios) AccessibilityInfo.announceForAccessibility(problem ? PROBLEMS[problem] : store.get() ? ON : OFF)
  }
  return (
    <View style={styles.choice}>
      <View accessibilityLiveRegion="polite">
        <Text>{token ? ON : OFF}</Text>
      </View>
      <Button onPress={change} busy={busy}>
        {busy ? "One moment" : token ? "Turn off" : "Notify me"}
      </Button>
      <View accessibilityLiveRegion="polite">
        {problem && (
          <Text kind="strong" color="change">
            {PROBLEMS[problem]}
          </Text>
        )}
      </View>
      {problem === "blocked" && (
        <Button
          onPress={() => {
            setProblem(undefined)
            Linking.openSettings()
          }}
        >
          Open settings
        </Button>
      )}
    </View>
  )
}

const ON = "This phone gets a notification for each new one."
const OFF = "Get a notification on this phone for each new one."
const PROBLEMS = {
  blocked: "Notifications from this app are off in the phone’s settings.",
  failed: "That didn’t work. Check your connection and try again.",
}

/** Opens what a notification is about when someone taps it, and reads the conference again when one comes. */
export const Notifications = notifications ? Listener : () => null

function Listener() {
  const { sessions } = useConference()
  const response = notifications!.useLastNotificationResponse()
  useEffect(() => {
    if (!response) return
    const { identifier, content } = response.notification.request
    notifications!.clearLastNotificationResponse()
    // Android can hand over the same tap again when the app starts another time.
    if (identifier === kept(TAPPED)) return
    keep(TAPPED, identifier)
    const { announcement, session } = content.data ?? {}
    refreshAfter(String(announcement))
    const about = sessions.find(({ id }) => id === session)
    if (about && !isBreak(about)) router.navigate(`/programme/${about.slug}`)
    // Not navigate, which would open a second set of tabs over a session.
    else router.dismissTo("/")
  }, [response, sessions])

  useEffect(() => {
    const again = () => renew().catch((error) => console.warn("Couldn't renew the notifications:", error))
    again()
    const returning = AppState.addEventListener("change", (state) => {
      if (state === "active") again()
    })
    const coming = notifications!.addNotificationReceivedListener(({ request }) =>
      refreshAfter(String(request.content.data?.announcement))
    )
    return () => {
      returning.remove()
      coming.remove()
    }
  }, [])
  return null
}

const styles = StyleSheet.create({
  choice: { gap: 14, marginHorizontal: gutter, marginBottom: 22 },
})
