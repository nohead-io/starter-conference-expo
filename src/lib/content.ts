// Every read from Nohead, for the routes' loaders. It uses the API key, so it
// runs on the server only: components get what a loader returns.
import { Nohead, type NoheadRecord } from "@nohead/sdk"
import type {
  AnnouncementsData,
  QuestionsData,
  RoomsData,
  SessionsData,
  SpeakersData,
} from "../../nohead-types"

export interface Image {
  image_url: string
  alt: string
  width: number
  height: number
}

export type Room = Pick<RoomsData, "name" | "slug" | "directions" | "order">

export interface Speaker extends Pick<SpeakersData, "name" | "slug" | "role" | "bio" | "website"> {
  featured: boolean
  photo: Image | null
}

export interface Session extends Pick<
  SessionsData<unknown>,
  "slug" | "title" | "type" | "starts_at" | "ends_at" | "summary"
> {
  id: string
  cancelled: boolean
  featured: boolean
  /** Null when the room it names isn't published. */
  room: Pick<Room, "name" | "slug" | "order"> | null
  speakers: Pick<Speaker, "name" | "slug" | "role" | "photo">[]
  image: Image | null
}

/** An announcement, numbered in the order they were posted. */
export interface Announcement extends Pick<AnnouncementsData, "title" | "body" | "posted_at"> {
  id: string
  number: number
  /** The slug of the session it's about. */
  session: string | null
}

export interface Question extends Pick<QuestionsData, "session" | "question" | "name"> {
  id: string
}

type SpeakerRecord = NoheadRecord<SpeakersData, { photo: Image | null }>
type SessionRecord = NoheadRecord<
  SessionsData<unknown>,
  { room: NoheadRecord<RoomsData> | null; speakers: SpeakerRecord[]; image: Image | null }
>

let client: Nohead | undefined

/**
 * Reads NOHEAD_API_KEY, once there's a request. It gives up after 5 seconds and
 * doesn't retry, as a retry may wait up to a minute for the key's rate limit:
 * Cloudflare shows the last good page instead.
 */
function nohead() {
  return (client ??= new Nohead({ timeout: 5000, maxRetries: 0 }))
}

/** What was read in the last half a minute, so that pages share it: Nohead counts each request. */
const recent = new Map<string, { readAt: number; value: unknown }>()
const RECENT = process.env.NODE_ENV === "production" ? 30_000 : 0

async function remember<T>(name: string, read: () => Promise<T>): Promise<T> {
  const found = recent.get(name)
  if (found && Date.now() - found.readAt < RECENT) return found.value as T
  const value = await read()
  recent.set(name, { readAt: Date.now(), value })
  return value
}

/** The fields an <img> needs, without the rest of the asset. */
function image(asset: Image | null | undefined): Image | null {
  if (!asset?.image_url) return null
  const { image_url, alt, width, height } = asset
  return { image_url, alt: alt ?? "", width, height }
}

/** Every session, in the programme's order: by time, then by the order of the rooms. */
export const readSessions = () =>
  remember("sessions", async (): Promise<Session[]> => {
    const records: SessionRecord[] = await Array.fromAsync(
      nohead().records.list<SessionRecord["data"], SessionRecord["expanded"]>("sessions", {
        sort: "starts_at",
        limit: 100,
        expand: ["room", "image", "speakers.photo"],
      })
    )
    return records
      .map(({ id, data, expanded }) => ({
        id,
        slug: data.slug,
        title: data.title,
        type: data.type,
        starts_at: data.starts_at,
        ends_at: data.ends_at,
        cancelled: Boolean(data.cancelled),
        featured: Boolean(data.featured),
        summary: data.summary,
        room: expanded.room && {
          name: expanded.room.data.name,
          slug: expanded.room.data.slug,
          order: expanded.room.data.order,
        },
        speakers: expanded.speakers.map((speaker) => ({
          name: speaker.data.name,
          slug: speaker.data.slug,
          role: speaker.data.role,
          photo: image(speaker.expanded.photo),
        })),
        image: image(expanded.image),
      }))
      .sort(
        (a, b) =>
          Date.parse(a.starts_at) - Date.parse(b.starts_at) ||
          (a.room?.order ?? Infinity) - (b.room?.order ?? Infinity)
      )
  })

/** Every session's description as HTML, by its ID, as Nohead renders it: only known elements, and every text escaped. */
export const readDescriptions = () =>
  remember("descriptions", async () => {
    const records = await Array.fromAsync(
      nohead().records.list<SessionsData<string>>("sessions", { limit: 100, rich_text: "html" })
    )
    return new Map(records.map(({ id, data }) => [id, data.description]))
  })

export const readSpeakers = () =>
  remember("speakers", async (): Promise<Speaker[]> => {
    const records = await Array.fromAsync(
      nohead().records.list<SpeakerRecord["data"], SpeakerRecord["expanded"]>("speakers", {
        limit: 100,
        expand: ["photo"],
      })
    )
    return records.map(({ data, expanded }) => ({
      name: data.name,
      slug: data.slug,
      role: data.role,
      bio: data.bio,
      website: data.website,
      featured: Boolean(data.featured),
      photo: image(expanded.photo),
    }))
  })

export const readRooms = () =>
  remember("rooms", async (): Promise<Room[]> => {
    const records = await Array.fromAsync(
      nohead().records.list<RoomsData>("rooms", { sort: "order", limit: 100 })
    )
    return records.map(({ data: { name, slug, directions, order } }) => ({ name, slug, directions, order }))
  })

/** Every published announcement, the first one first. */
export const readAnnouncements = () =>
  remember("announcements", async (): Promise<Announcement[]> => {
    const records = await Array.fromAsync(
      nohead().records.list<AnnouncementsData, { session: NoheadRecord<SessionsData<unknown>> | null }>(
        "announcements",
        { sort: "posted_at", limit: 100, expand: ["session"] }
      )
    )
    return records.map(({ id, data, expanded }, i) => ({
      id,
      number: i + 1,
      title: data.title,
      body: data.body,
      posted_at: data.posted_at,
      session: expanded.session?.data.slug ?? null,
    }))
  })

/** The questions your team has published. */
export const readQuestions = () =>
  remember("questions", async (): Promise<Question[]> => {
    const records = await Array.fromAsync(nohead().records.list<QuestionsData>("questions", { limit: 100 }))
    return records.map(({ id, data: { session, question, name } }) => ({ id, session, question, name }))
  })
