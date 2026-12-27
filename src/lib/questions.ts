// Sends attendees' questions to Nohead, with a key of its own that can write
// records and read nothing. It runs on the server only, as content.ts does.
import { Nohead } from "@nohead/sdk"
import type { QuestionsData } from "../../nohead-types"

/** What the app sends. */
export interface NewQuestion extends QuestionsData {
  /** The phone's own name for this question, the same when it sends it again. */
  id: string
}

let client: Nohead | undefined

/** Without the key, the app leaves its form out. */
export const canAsk = () => Boolean(process.env.NOHEAD_FORM_KEY)

/**
 * Creates the question unpublished, so nobody sees it until your team has read
 * it. A phone that got no answer sends the question again with the same ID, and
 * Nohead answers as it did the first time instead of creating a second one.
 */
export async function ask({ session, question, name, id }: NewQuestion) {
  client ??= new Nohead({ apiKey: process.env.NOHEAD_FORM_KEY, timeout: 10_000, maxRetries: 0 })
  await client.records.create<QuestionsData>(
    "questions",
    { data: { session, question, name: name || undefined } },
    { idempotencyKey: /^[\w-]{1,64}$/.test(id) ? id : undefined }
  )
}
