// Uploads the demo conference in seed/ to a Nohead project: rooms, speakers
// (with their photos), sessions, announcements and questions.
//
// Push the schema first, then run it once with a key that can write records
// and assets (records:read, records:write, assets:write):
//
//   pnpm nohead schema push --yes
//   NOHEAD_SEED_KEY=... pnpm seed
//
// It creates what is missing and leaves records that already exist alone,
// matched by slug (announcements by title, questions by their text), so
// running it again is safe and never overwrites edits.
import { openAsBlob } from "node:fs"
import { basename, join } from "node:path"
import { Nohead } from "@nohead/sdk"
import type { AnnouncementsData, QuestionsData, RoomsData, SpeakersData } from "../nohead-types.d.ts"
import { upcoming } from "./dates.ts"
import { list, programme, seed, type Image } from "./files.ts"

// A key of its own, never the site's: NOHEAD_API_KEY can't write.
const apiKey = process.env.NOHEAD_SEED_KEY
if (!apiKey)
  throw new Error(
    "NOHEAD_SEED_KEY isn't set: create the key described in the README, under “The demo content”."
  )
const nohead = new Nohead({ apiKey })

/** The record being built's uploads, removed again if it isn't created. */
let uploads: string[] = []

/** Uploads an image a seed file names (its path relative to seed/), with its alt text. */
async function upload({ image, alt }: Image) {
  const path = join(seed, image)
  const asset = await nohead.assets.upload(await openAsBlob(path), { filename: basename(path), alt })
  uploads.push(asset.id)
  return asset.id
}

/**
 * Creates each record the collection doesn't have yet (by the value of its
 * `key` field). Returns every key's record ID, new and old. The editor lists
 * the newest first, so the last is created first: it reads in the files' order.
 */
async function sync<T extends object>(
  collection: string,
  key: string & keyof T,
  items: (T & { publish?: boolean })[],
  dataOf: (item: T) => Promise<object> | object
) {
  const ids = new Map<string, string>()
  for await (const record of nohead.records.list(collection)) {
    ids.set(String(record.data[key]), record.id)
  }
  let created = 0
  for (const { publish = true, ...rest } of items.toReversed()) {
    const item = rest as unknown as T
    const name = String(item[key])
    if (ids.has(name)) continue
    uploads = []
    let record
    try {
      const data = (await dataOf(item)) as Record<string, unknown>
      record = await nohead.records.create(collection, { data, publish })
    } catch (error) {
      // Don't leave its images behind; the next run uploads them again.
      await Promise.all(uploads.map((id) => nohead.assets.delete(id).catch(() => {})))
      throw error
    }
    ids.set(name, record.id)
    created++
    console.log(`  + ${collection}/${name}`)
  }
  console.log(`${collection}: ${created} created, ${items.length - created} already there`)
  return ids
}

/** The record ID of the entry a seed file names by slug. */
function idOf(ids: Map<string, string>, slug: string, what: string) {
  const id = ids.get(slug)
  if (!id) throw new Error(`${what} "${slug}" isn't in seed/.`)
  return id
}

// What the files have: the records' own fields, with slugs in place of IDs and pictures still to upload.
type Room = Omit<RoomsData, "order">
type Speaker = Omit<SpeakersData, "photo"> & { photo: Image }

const rooms = await sync(
  "rooms",
  "slug",
  (await list<Room>("rooms.yaml")).map((room, i) => ({ ...room, order: i + 1 })),
  (room) => room
)

const speakers = await sync("speakers", "slug", await list<Speaker>("speakers.yaml"), async (speaker) => ({
  ...speaker,
  photo: await upload(speaker.photo),
}))

const conference = await programme()
const moment = upcoming(conference.map((session) => session.ends_at))

const sessions = await sync("sessions", "slug", conference, async (session) => ({
  ...session,
  starts_at: moment(session.starts_at),
  ends_at: moment(session.ends_at),
  room: idOf(rooms, session.room, `Session ${session.slug}'s room`),
  speakers: session.speakers?.map((slug) => idOf(speakers, slug, `Session ${session.slug}'s speaker`)),
  image: session.image && (await upload(session.image)),
  description: session.description || undefined,
}))

await sync("announcements", "title", await list<AnnouncementsData>("announcements.yaml"), (announcement) => ({
  ...announcement,
  posted_at: moment(announcement.posted_at),
  session: announcement.session && idOf(sessions, announcement.session, "An announcement's session"),
}))

await sync("questions", "question", await list<QuestionsData>("questions.yaml"), (question) => ({
  ...question,
  session: idOf(sessions, question.session, "A question's session"),
}))
