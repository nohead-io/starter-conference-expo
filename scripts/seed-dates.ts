// Moves the demo conference forward once it's over, as `pnpm seed` does when
// it creates it: every session and announcement keeps its weekday and its
// time, and the demo is always coming up. Run it with a key that can read and
// write records (records:read, records:write):
//
//   NOHEAD_SEED_KEY=... pnpm seed:dates
//
// Until the last session has ended, it changes nothing, so it can run on a
// schedule. If it stops part way, run it again: each record is compared with
// its own file in seed/, so those already moved stay where they are. Times
// you've edited keep their edits, and records that aren't in seed/ their dates.
import { Nohead } from "@nohead/sdk"
import type { AnnouncementsData } from "../nohead-types.d.ts"
import { moved, stepsBehind, upcoming } from "./dates.ts"
import { list, programme } from "./files.ts"

// A key of its own, never the site's: NOHEAD_API_KEY can't write.
const apiKey = process.env.NOHEAD_SEED_KEY
if (!apiKey)
  throw new Error(
    "NOHEAD_SEED_KEY isn't set: create the key described in the README, under “The demo content”."
  )
const nohead = new Nohead({ apiKey })

const sessions = await programme()
const announcements = await list<AnnouncementsData>("announcements.yaml")
const moment = upcoming(sessions.map((session) => session.ends_at))

/**
 * Moves the given date fields of each record that's behind, and says how many
 * it moved. `seeded` has the first field's date in seed/, by the record's `key`.
 */
async function move(collection: string, key: string, fields: string[], seeded: Map<string, string>) {
  // Read them all before changing any, so that no change shifts the pages still to come.
  const records = await Array.fromAsync(nohead.records.list<Record<string, string>>(collection))
  let count = 0
  for (const { id, data, revision } of records) {
    const date = seeded.get(data[key]!)
    const steps = date ? stepsBehind(data[fields[0]!]!, moment(date)) : 0
    if (!steps) continue
    await nohead.records.update(
      id,
      { data: Object.fromEntries(fields.map((field) => [field, moved(data[field]!, steps)])) },
      { ifMatch: revision, changeNote: "Moved forward with the rest of the conference." }
    )
    count++
  }
  console.log(`${collection}: ${count} moved forward, ${records.length - count} left as they are`)
}

const sessionDates = new Map(sessions.map((session) => [session.slug, session.starts_at]))
await move("sessions", "slug", ["starts_at", "ends_at"], sessionDates)
const announcementDates = new Map(announcements.map(({ title, posted_at }) => [title, posted_at]))
await move("announcements", "title", ["posted_at"], announcementDates)
