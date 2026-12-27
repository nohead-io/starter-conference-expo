import { createStore, keep, kept } from "./store"

const KEY = "drafts"
const NAME = "name"

export interface Draft {
  question: string
  name: string
  /**
   * What the server knows it by. It's the same when the same words are sent
   * again, so a question whose answer got lost isn't asked twice.
   */
  id: string
}

/** What became of a session's question since the app was opened. */
export interface Outcome {
  sending?: boolean
  sent?: boolean
  error?: string
  /** How many questions have been sent: the fields start again with each. */
  asked?: number
}

/** The questions someone has started, by session. They're kept until they're sent, for when there's no signal. */
const drafts = createStore<Record<string, Draft>>(kept<Record<string, Draft>>(KEY) ?? {})
/** By session too, and not in the form, as someone may leave it while their question is on its way. */
const outcomes = createStore<Record<string, Outcome>>({})

function save(session: string, draft?: Draft) {
  const { [session]: before, ...others } = drafts.get()
  drafts.set(draft ? { ...others, [session]: draft } : others)
  keep(KEY, drafts.get())
}

function conclude(session: string, outcome: Outcome) {
  const { asked = 0 } = outcomes.get()[session] ?? {}
  outcomes.set({ ...outcomes.get(), [session]: { ...outcome, asked: outcome.sent ? asked + 1 : asked } })
}

/** It has to be different for each question and on each phone, not a secret. */
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

export const draftOf = (session: string): Draft =>
  drafts.get()[session] ?? { question: "", name: kept<string>(NAME) ?? "", id: newId() }

export const useOutcome = (session: string): Outcome => outcomes.use()[session] ?? {}

export function write(session: string, change: Partial<Omit<Draft, "id">>) {
  save(session, { ...draftOf(session), ...change, id: newId() })
  // What it says is about the question before this one.
  if (!outcomes.get()[session]?.sending) conclude(session, {})
}

/** Sends the question, unless it's on its way already. */
export async function send(session: string): Promise<Outcome> {
  if (outcomes.get()[session]?.sending) return { sending: true }
  conclude(session, { sending: true })
  // That locks the fields, and iOS then corrects the last word: this waits for it.
  await new Promise((resolve) => setTimeout(resolve, 100))
  const outcome = await post(session, draftOf(session))
  conclude(session, outcome)
  return outcome
}

async function post(session: string, draft: Draft): Promise<Outcome> {
  if (!draft.question.trim()) return { error: "Write your question first." }
  try {
    const response = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session, ...draft }),
      signal: AbortSignal.timeout(15_000),
    })
    // Not just any success: a Wi-Fi network's sign-in page can answer in the server's place.
    if (response.status !== 201) {
      const { error } = await response.json()
      if (typeof error !== "string") throw new Error(`The server answered ${response.status}.`)
      // Nohead refused it, and would give the same ID the same answer for a day.
      if (response.status === 422) save(session, { ...draft, id: newId() })
      return { error }
    }
  } catch (error) {
    console.warn("Couldn't send the question:", error)
    return { error: "Your question couldn’t be sent. It’s kept on this phone, so you can try again." }
  }
  save(session)
  keep(NAME, draft.name)
  return { sent: true }
}
