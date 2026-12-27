import { readSessions, readSpeakers } from "@/lib/content"
import { isBreak } from "@/lib/programme"
import { absolute } from "@/lib/site"

export async function GET(request: Request) {
  const [sessions, speakers] = await Promise.all([readSessions(), readSpeakers()])
  const paths = [
    "/",
    "/programme",
    "/speakers",
    "/venue",
    "/about",
    ...sessions.filter((session) => !isBreak(session)).map((session) => `/programme/${session.slug}`),
    ...speakers.map((speaker) => `/speakers/${speaker.slug}`),
  ]
  const origin = absolute("/") ?? new URL(request.url).origin
  const urls = paths.map((path) => `  <url><loc>${origin}${path === "/" ? "" : path}</loc></url>`)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } }
  )
}
