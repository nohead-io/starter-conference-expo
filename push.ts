// Push notifications, which are optional: README.md says how to turn them on.
// Nohead calls /api/push/announcements when an announcement is published, and
// this sends it to the phones that asked for them, through Expo's push service.
// It's part of the Worker and not a route in src/app, as Expo's routes can't
// reach the Worker's storage.
import { DurableObject } from "cloudflare:workers"
import { unwrapWebhook, WebhookVerificationError } from "@nohead/sdk/webhooks"
import type { AnnouncementsData } from "./nohead-types"

const EXPO = "https://exp.host/--/api/v2/push/"

/** Expo's limit for one request. */
const BATCH = 100
/** Expo knows by then what became of a notification. */
const RECEIPTS_AFTER = 15 * 60_000
/** An announcement that couldn't be sent for this long isn't news any more. */
const TOO_OLD = 60 * 60_000

/** More than Nohead sends for its largest records, as the webhook is called for every collection. */
const MAX_EVENT = 4 * 1024 * 1024

export interface PushEnv {
  /** Both from wrangler.jsonc. PUSH is commented out there until you turn push notifications on. */
  PUSH?: { getByName(name: string): Pick<Push, "add" | "remove" | "send"> }
  PHONES: { limit(options: { key: string }): Promise<{ success: boolean }> }
  /** The webhook's signing secret. */
  NOHEAD_WEBHOOK_SECRET?: string
  /** Only if you've turned on enhanced security for push notifications at expo.dev. */
  EXPO_ACCESS_TOKEN?: string
}

interface Announcement extends Pick<AnnouncementsData, "title" | "body" | "session"> {
  id: string
}

/** Answers everything under /api/push. */
export async function push(request: Request, env: PushEnv): Promise<Response> {
  const { PUSH, NOHEAD_WEBHOOK_SECRET: secret } = env
  if (!PUSH || !secret) return say(404, "Push notifications aren’t set up.")
  const phones = PUSH.getByName("phones")

  const { pathname } = new URL(request.url)
  if (pathname === "/api/push/announcements" && request.method === "POST") {
    return announce(request, secret, phones)
  }
  if (pathname === "/api/push" && (request.method === "POST" || request.method === "DELETE")) {
    const { success } = await env.PHONES.limit({ key: request.headers.get("CF-Connecting-IP") ?? "" })
    if (!success) return say(429, "Too many phones at once. Try again in a minute.")
    if (tooLong(request, 1024)) return say(413, "That’s too long.")
    const body: { token?: unknown } | null = await request.json().catch(() => null)
    const token = body?.token
    if (typeof token !== "string" || !/^Expo(nent)?PushToken\[[\w-]{1,64}\]$/.test(token)) {
      return say(422, "That isn’t an Expo push token.")
    }
    await (request.method === "POST" ? phones.add(token) : phones.remove(token))
    return new Response(null, { status: 204 })
  }
  return say(404, "There’s nothing here.")
}

/** Nohead keeps these answers, and shows them with the webhook's deliveries. */
async function announce(request: Request, secret: string, phones: Pick<Push, "send">) {
  if (tooLong(request, MAX_EVENT)) return say(413, "That’s too long.")
  let event
  try {
    event = await unwrapWebhook<AnnouncementsData>(await request.text(), request.headers, { secret })
  } catch (error) {
    if (error instanceof WebhookVerificationError) return say(401, error.message)
    throw error
  }
  // Editing an announcement is another event, so fixing a typo doesn't send it again.
  if (event.type !== "record.published") return say(200, `Nothing to send for ${event.type}.`)
  const { record } = event.data
  if (record?.collection !== "announcements") return say(200, "Nothing to send: it isn’t an announcement.")
  if (Date.now() - Date.parse(event.created_at) > TOO_OLD) {
    return say(200, "Not sent: it was published more than an hour ago.")
  }

  const { title, body, session } = record.data
  try {
    return say(200, await phones.send({ id: record.id, title, body, session }))
  } catch (error) {
    console.error("Couldn't send an announcement:", error)
    // Nohead then calls again: after 5 seconds, 5 minutes and half an hour.
    return say(503, `Not sent to every phone yet. ${error}`)
  }
}

/** Told before it's read. */
const tooLong = (request: Request, bytes: number) =>
  !(Number(request.headers.get("Content-Length") ?? NaN) <= bytes)

const say = (status: number, text: string) => new Response(text, { status })

type Outcome =
  { status: "ok"; id?: string } | { status: "error"; message: string; details?: { error?: string } }

/**
 * The phones that asked for announcements. A Durable Object is a class that
 * Cloudflare keeps one copy of, with a small database of its own.
 */
export class Push extends DurableObject<PushEnv> {
  private sql = this.ctx.storage.sql
  private last: Promise<unknown> = Promise.resolve()

  constructor(...args: ConstructorParameters<typeof DurableObject<PushEnv>>) {
    super(...args)
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS phones (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE);
      -- How far each announcement got: the last phone it was sent to, and whether that was all of them.
      CREATE TABLE IF NOT EXISTS announcements (
        id TEXT PRIMARY KEY, phone INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0
      );
      -- What to ask Expo about later: its ID for each notification, with the phone's token, as JSON.
      CREATE TABLE IF NOT EXISTS receipts (id INTEGER PRIMARY KEY, tokens TEXT NOT NULL);
    `)
  }

  add(token: string) {
    this.sql.exec("INSERT OR IGNORE INTO phones (token) VALUES (?)", token)
  }

  remove(token: string) {
    this.sql.exec("DELETE FROM phones WHERE token = ?", token)
  }

  /**
   * Sends an announcement to every phone, once, however often Nohead calls or
   * someone publishes it. If Expo can't be reached halfway, it throws, and the
   * next call goes on from there. One runs at a time, as Nohead may call again
   * while the first is still going.
   */
  send(announcement: Announcement): Promise<string> {
    const next = this.last.then(() => this.sendAll(announcement))
    this.last = next.catch(() => {})
    return next
  }

  private async sendAll({ id, title, body, session }: Announcement) {
    this.sql.exec("INSERT OR IGNORE INTO announcements (id) VALUES (?)", id)
    const [state] = this.sql
      .exec<{ phone: number; done: number }>("SELECT phone, done FROM announcements WHERE id = ?", id)
      .toArray()
    if (state!.done) return "Not sent again: every phone has had this announcement."

    const message = {
      title,
      body,
      sound: "default",
      // The app makes this channel, in src/mobile/push.tsx. Android drops what's sent to any other.
      channelId: "announcements",
      priority: "high",
      // A phone that has been off for longer than this doesn't get it. It's in the app anyway.
      ttl: TOO_OLD / 1000,
      // If a phone gets it twice, the second takes the first one's place.
      collapseId: id,
      tag: id,
      data: { announcement: id, session },
    }
    let after = state!.phone
    let sent = 0
    for (;;) {
      const phones = this.sql
        .exec<{ id: number; token: string }>(
          "SELECT id, token FROM phones WHERE id > ? ORDER BY id LIMIT ?",
          after,
          BATCH
        )
        .toArray()
      if (!phones.length) break
      const tokens = await this.sendTo(
        phones.map(({ token }) => token),
        message
      )
      after = phones.at(-1)!.id
      sent += Object.keys(tokens).length
      if (sent) this.sql.exec("UPDATE announcements SET phone = ? WHERE id = ?", after, id)
      this.sql.exec("INSERT INTO receipts (tokens) VALUES (?)", JSON.stringify(tokens))
      await this.ctx.storage.setAlarm(Date.now() + RECEIPTS_AFTER)
    }
    // For a reason that's yours to fix, such as a missing EXPO_ACCESS_TOKEN: the next call tries them all again.
    if (after && !sent && !state!.phone) {
      throw new Error("Expo took none of them. The Worker's log says why.")
    }
    this.sql.exec("UPDATE announcements SET done = 1 WHERE id = ?", id)
    return `Sent to ${sent} ${sent === 1 ? "phone" : "phones"}.`
  }

  /** Sends one batch, and returns the token for each of Expo's IDs. What Expo refuses, it logs. */
  private async sendTo(tokens: string[], message: object): Promise<Record<string, string>> {
    const { data, errors } = await this.expo<Outcome[]>("send", [{ ...message, to: tokens }])
    if (errors) {
      // Someone has registered a phone with another project's app, which Expo
      // doesn't take in the same request.
      const [{ code, details }] = errors
      const projects = code === "PUSH_TOO_MANY_EXPERIENCE_IDS" ? Object.values(details ?? {}) : []
      if (projects.length > 1) {
        return Object.assign({}, ...(await Promise.all(projects.map((part) => this.sendTo(part, message)))))
      }
      // Not an error to stop at: the phones after these should still get theirs.
      console.error("Expo refused a request:", JSON.stringify(errors))
      return {}
    }
    this.check(data!.map((ticket, i) => [tokens[i]!, ticket]))
    const taken = data!.flatMap((ticket, i) => (ticket.status === "ok" ? [[ticket.id!, tokens[i]!]] : []))
    return Object.fromEntries(taken)
  }

  /** Asks Expo what became of the notifications it took. Cloudflare calls this at the time given to setAlarm. */
  async alarm() {
    const rows = this.sql.exec<{ id: number; tokens: string }>("SELECT id, tokens FROM receipts").toArray()
    for (const row of rows) {
      const tokens: Record<string, string> = JSON.parse(row.tokens)
      const ids = Object.keys(tokens)
      if (ids.length) {
        const { data } = await this.expo<Record<string, Outcome>>("getReceipts", { ids })
        this.check(Object.entries(data ?? {}).map(([id, receipt]) => [tokens[id]!, receipt]))
      }
      this.sql.exec("DELETE FROM receipts WHERE id = ?", row.id)
    }
  }

  /** Forgets the phones that no longer have the app, and logs what else went wrong, once for each reason. */
  private check(outcomes: [token: string, outcome: Outcome][]) {
    const problems = new Set<string>()
    for (const [token, outcome] of outcomes) {
      if (outcome.status === "ok") continue
      if (outcome.details?.error === "DeviceNotRegistered") this.remove(token)
      else problems.add(`${outcome.details?.error}: ${outcome.message}`)
    }
    if (problems.size) console.error("Expo couldn't send to every phone:", [...problems].join("\n"))
  }

  private async expo<Data>(path: "send" | "getReceipts", body: unknown) {
    const token = this.env.EXPO_ACCESS_TOKEN
    const response = await fetch(EXPO + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8_000),
    })
    // A 4xx says what's wrong with the request. These two pass by themselves.
    if (response.status === 429 || response.status >= 500) {
      throw new Error(`Expo's push service answered ${response.status}.`)
    }
    return (await response.json()) as {
      data?: Data
      errors?: [{ code: string; message: string; details?: Record<string, string[]> }]
    }
  }
}
