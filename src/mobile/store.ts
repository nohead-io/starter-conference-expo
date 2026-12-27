import Storage from "expo-sqlite/kv-store"
import { useSyncExternalStore } from "react"

/** A value outside React that components can follow. */
export function createStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  const get = () => value
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }
  return {
    get,
    set(next: T) {
      value = next
      for (const listener of listeners) listener()
    },
    use: () => useSyncExternalStore(subscribe, get),
  }
}

/** What the phone kept under a key, if anything. */
export function kept<T>(key: string): T | null {
  try {
    return JSON.parse(Storage.getItemSync(key) ?? "null")
  } catch {
    return null
  }
}

/** Keeps something on the phone. On a full phone it can't: the app then has it only until it closes. */
export function keep(key: string, value: unknown) {
  try {
    Storage.setItemSync(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`Couldn't keep ${key}:`, error)
  }
}
