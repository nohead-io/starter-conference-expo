// The conference as this phone last read it. The app reads all of it in one
// piece, keeps it, and shows what it has kept: without a signal, every screen
// still works.
import { useEffect } from "react"
import { AppState } from "react-native"
import type { Conference } from "@/lib/content"
import { now } from "./clock"
import { keepPictures } from "./pictures"
import { createStore, keep, kept } from "./store"

interface Copy {
  /** When it was read, in milliseconds. */
  readAt: number
  conference: Conference
}

/** Change the number when `Conference` changes shape: a new version of the app can't use an old copy. */
const KEY = "conference-1"

/** Room changes should reach people while they're there, so an open app looks again this often. */
const EVERY = 2 * 60_000
/** And this often after it couldn't, for when the signal comes back. */
const RETRY = 20_000

const store = createStore<{ copy: Copy | null; failed: boolean }>({ copy: kept<Copy>(KEY), failed: false })

let running: Promise<void> | undefined
let triedAt = 0

/** Reads the conference again. Whatever happens, the copy on the phone stays usable. */
export const refresh = () => (running ??= read().finally(() => (running = undefined)))

/** The last announcement a notification came for. */
let latest: string | undefined

/**
 * Reads the conference with an announcement that has just been published. It
 * asks at another address, as Cloudflare may still have a copy from before it.
 */
export async function refreshAfter(announcement: string) {
  if (latest === announcement) return
  latest = announcement
  await running
  await refresh()
}

async function read() {
  triedAt = Date.now()
  try {
    // The app's own server, which holds the Nohead key: app.json's `origin`, or your computer in development.
    const address = latest ? `/api/conference?after=${encodeURIComponent(latest)}` : "/api/conference"
    const response = await fetch(address, { signal: AbortSignal.timeout(15_000) })
    if (!response.ok) throw new Error(`The server answered ${response.status}.`)
    const conference: Conference = await response.json()
    // A Wi-Fi network's sign-in page can answer in the server's place.
    if (!Array.isArray(conference.sessions)) throw new Error("That wasn't the conference.")
    const copy = { readAt: now(), conference }
    store.set({ copy, failed: false })
    keep(KEY, copy)
    keepPictures(conference)
  } catch (error) {
    console.warn("Couldn't read the conference:", error)
    store.set({ ...store.get(), failed: true })
  }
}

/** Keeps the copy fresh while the app is open: when it opens, when someone comes back to it, and in between. */
export function useFreshConference() {
  useEffect(() => {
    refresh()
    const returning = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh()
    })
    const timer = setInterval(() => {
      if (AppState.currentState !== "active") return
      if (Date.now() - triedAt >= (store.get().failed ? RETRY : EVERY)) refresh()
    }, 5_000)
    return () => {
      returning.remove()
      clearInterval(timer)
    }
  }, [])
}

/** What's known about the copy: whether there is one, how old it is, and whether the last try failed. */
export const useCopy = store.use

/** The conference. The layout shows no screen until there's a copy to show. */
export function useConference(): Conference {
  const { copy } = store.use()
  if (!copy) throw new Error("There's no copy of the conference yet.")
  return copy.conference
}
