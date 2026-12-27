// Every read from Nohead, for the website's loaders and the app's API route. It
// uses the API key, so it runs on the server only: the website's pages get what
// a loader returns, and the app what /api/conference does.
import { Nohead, type NoheadRecord, type RichTextNode } from "@nohead/sdk"
import type {
  AnnouncementsData,
  QuestionsData,
  RoomsData,
  SessionsData,
  SpeakersData,
} from "../../nohead-types"
import { canAsk } from "./questions"

export interface Image {
  image_url: string
  alt: string
  width: number
  height: number
}

export interface Video {
  media_url: string
  alt: string
  /** A frame of it. Null for the first seconds after its upload, and for one too long or too large to have one. */
  poster: Image | null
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

/**
 * Rich text as Nohead stores it: a tree of blocks and text. The website asks for
 * HTML instead, but phones have nothing to show HTML with, so the app draws this.
 */
export interface RichText extends RichTextNode {
  content?: RichText[]
  /** The picture or the video itself, when the block is one: Nohead stores its ID, and `readFullSessions` adds this. */
  image?: Image | null
  video?: Video | null
}

/** All of the conference, in one piece: the app keeps it on the phone, for when there's no signal. */
export interface Conference {
  sessions: (Session & { description: RichText | null })[]
  speakers: Speaker[]
  rooms: Room[]
  announcements: Announcement[]
  questions: Question[]
  /** Whether the server can take questions: without NOHEAD_FORM_KEY, it can't. */
  asking: boolean
  /** Whether it can send push notifications (push.ts). */
  notifying: boolean
}

export interface Question extends Pick<QuestionsData, "session" | "question" | "name"> {
  id: string
}

type Media = Image & Pick<Nohead.Asset, "id" | "media_url" | "poster_url">
type SpeakerRecord = NoheadRecord<SpeakersData, { photo: Image | null }>
type SessionRecord = NoheadRecord<
  SessionsData<RichTextNode>,
  {
    room: NoheadRecord<RoomsData> | null
    speakers: SpeakerRecord[]
    image: Image | null
    description?: Media[]
  }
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

/** A video's address, and its poster as an image: the asset's width and height are the poster's. */
function video({ media_url, poster_url, ...asset }: Media): Video | null {
  if (!media_url) return null
  return {
    media_url,
    alt: asset.alt ?? "",
    poster: poster_url ? image({ ...asset, image_url: poster_url }) : null,
  }
}

/** Rich text with its pictures and videos in it. They only stand between its other blocks, not inside them. */
function illustrated(text: RichText | undefined, assets: Media[] = []) {
  if (!text) return null
  const content = text.content?.map((node) => {
    const asset = assets.find(({ id }) => id === node.attrs?.asset_id)
    if (!asset) return node
    // Its alt text here, not the asset's: empty means it's decorative.
    const shown = { ...asset, alt: node.attrs?.alt ?? "" }
    return node.type === "video" ? { ...node, video: video(shown) } : { ...node, image: image(shown) }
  })
  return { ...text, content }
}

/** Every session, in the programme's order: by time, then by the order of the rooms. */
export async function readSessions(): Promise<Session[]> {
  return (await readFullSessions()).map(({ description, ...session }) => session)
}

const readFullSessions = () =>
  remember("sessions", async (): Promise<Conference["sessions"]> => {
    const records: SessionRecord[] = await Array.fromAsync(
      nohead().records.list<SessionRecord["data"], SessionRecord["expanded"]>("sessions", {
        sort: "starts_at",
        limit: 100,
        expand: ["room", "image", "speakers.photo", "description"],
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
        description: illustrated(data.description, expanded.description),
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

/** `news` says that a phone asks because something has just changed, so what was read before doesn't do. */
export async function readConference(news: boolean): Promise<Conference> {
  const notifying = Boolean(process.env.NOHEAD_WEBHOOK_SECRET)
  if (news && notifying) recent.clear()
  const [sessions, speakers, rooms, announcements, questions] = await Promise.all([
    readFullSessions(),
    readSpeakers(),
    readRooms(),
    readAnnouncements(),
    readQuestions(),
  ])
  return {
    sessions,
    speakers,
    rooms,
    announcements,
    questions,
    asking: canAsk(),
    notifying,
  }
}
