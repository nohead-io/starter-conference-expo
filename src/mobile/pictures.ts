import { imageUrl } from "@nohead/sdk/images"
import { Directory, File, Paths } from "expo-file-system"
import type { Conference, Image } from "@/lib/content"

// One size of each picture, wherever it's shown, so that the one kept on the
// phone is the one a screen asks for.
const portraitUrl = (photo: Image) => imageUrl(photo, { width: 600, format: "webp" })
const pictureUrl = (image: Image) => imageUrl(image, { width: Math.min(image.width, 1290), format: "webp" })

// They're files of the app's own: iOS empties an image cache of what nobody has looked at for a week.
const folder = new Directory(Paths.document, "pictures")
const fileOf = (url: string) => new File(folder, url.replace(/^https?:\/\//, "").replace(/[^\w-]+/g, "_"))

/** The picture on the phone, or its address until it's there. */
function source(url: string) {
  const file = fileOf(url)
  return file.exists ? file.uri : url
}

export const portraitSource = (photo: Image) => source(portraitUrl(photo))
export const pictureSource = (image: Image) => source(pictureUrl(image))

let keeping = false

/** Downloads the pictures the phone doesn't have yet, so that they show without a signal too. */
export async function keepPictures({ sessions, speakers }: Conference) {
  if (keeping) return
  keeping = true
  const urls = [
    ...speakers.flatMap(({ photo }) => (photo ? portraitUrl(photo) : [])),
    ...sessions.flatMap(({ image, description }) => [
      ...(image ? [pictureUrl(image)] : []),
      ...(description?.content?.flatMap((node) => {
        const picture = node.image ?? node.video?.poster
        return picture ? pictureUrl(picture) : []
      }) ?? []),
    ]),
  ]
  try {
    folder.create({ idempotent: true, intermediates: true })
    for (const url of urls) {
      const file = fileOf(url)
      if (file.exists) continue
      try {
        // Moved into place once it's whole: the app may close halfway through.
        const part = await File.downloadFileAsync(url, new File(Paths.cache, file.name), { idempotent: true })
        await part.move(file)
      } catch (error) {
        // It's tried again the next time the conference is read.
        console.warn("Couldn't keep a picture:", error)
      }
    }
    const names = new Set(urls.map((url) => fileOf(url).name))
    for (const old of folder.list()) if (!names.has(old.name)) old.delete()
  } catch (error) {
    console.warn("Couldn't keep the pictures:", error)
  } finally {
    keeping = false
  }
}
