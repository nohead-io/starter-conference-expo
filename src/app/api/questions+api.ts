import { APIError, ValidationError } from "@nohead/sdk"
import { ask, canAsk } from "@/lib/questions"

/** The most a question's request may weigh: its fields' limits, several times over. */
const MAX_BYTES = 8 * 1024

/**
 * Takes a question from the app. The app shows `error` as it is. What may work
 * another time, it throws: worker.ts logs it, and the app asks to try again.
 * worker.ts also limits how many can come from one address.
 */
export async function POST(request: Request) {
  if (!canAsk()) return refuse(404, "Questions can’t be sent at the moment.")
  // Refused before it's read.
  if (!(Number(request.headers.get("Content-Length") ?? NaN) <= MAX_BYTES)) {
    return refuse(413, "The question is too long.")
  }
  const body: unknown = await request.json().catch(() => null)
  const text = (field: string) => {
    const value = (body as Record<string, unknown> | null)?.[field]
    return typeof value === "string" ? value.trim() : ""
  }

  try {
    await ask({ session: text("session"), question: text("question"), name: text("name"), id: text("id") })
  } catch (error) {
    if (error instanceof ValidationError) {
      const { session, question, name } = error.fieldErrors
      if (session) return refuse(422, "This session is no longer in the programme.")
      if (question) return refuse(422, `The question ${question}.`)
      if (name) return refuse(422, `The name ${name}.`)
    }
    // Refused for a reason that's yours to fix, such as the key's scopes or the
    // plan's limits. A 409 is a question still on its way, and a 429 is a wait.
    if (error instanceof APIError && error.status < 500 && error.status !== 409 && error.status !== 429) {
      console.error("Nohead refused a question:", error.message)
      return refuse(422, "Questions can’t be sent at the moment.")
    }
    // Expo would pass an APIError's own message on to the app.
    throw new Error(String(error), { cause: error })
  }
  return Response.json({}, { status: 201 })
}

const refuse = (status: number, error: string) => Response.json({ error }, { status })
