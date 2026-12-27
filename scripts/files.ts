import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"
import { parse } from "yaml"
import type { SessionsData } from "../nohead-types.d.ts"

export const seed = join(import.meta.dirname, "..", "seed")

/** A picture a seed file names (its path relative to seed/), with its alt text. */
export interface Image {
  image: string
  alt: string
}

/** A session as its file has it: slugs where the record has the IDs of its room and speakers. */
interface Session extends Omit<SessionsData<string>, "image"> {
  image?: Image
}

/** A Markdown file's YAML front matter and its body. */
async function markdown<T>(path: string) {
  const text = await readFile(path, "utf8")
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  if (!match) throw new Error(`${path} has no front matter`)
  return { data: parse(match[1]!) as T, body: match[2]!.trim() }
}

/** A YAML file's list. */
export async function list<T>(file: string) {
  return parse(await readFile(join(seed, file), "utf8")) as T[]
}

/** Every session in seed/, in the programme's order. */
export async function programme() {
  const files = (await readdir(join(seed, "sessions"))).filter((file) => file.endsWith(".md")).sort()
  return Promise.all(
    files.map(async (file): Promise<Session> => {
      const { data, body } = await markdown<Omit<Session, "description">>(join(seed, "sessions", file))
      return { ...data, description: body }
    })
  )
}
