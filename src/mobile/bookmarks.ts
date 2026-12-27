import { createStore, keep, kept } from "./store"

const KEY = "saved"

/** The IDs of the sessions someone saved. They stay on this phone: there are no accounts. */
const store = createStore<ReadonlySet<string>>(new Set(kept<string[]>(KEY)))

export const useSaved = store.use

export function toggleSaved(id: string) {
  const saved = new Set(store.get())
  if (!saved.delete(id)) saved.add(id)
  store.set(saved)
  keep(KEY, [...saved])
}
