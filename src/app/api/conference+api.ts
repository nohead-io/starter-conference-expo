import { readConference } from "@/lib/content"

/** Everything the app shows. Cloudflare keeps the answer as it does the pages (worker.ts). */
export async function GET(request: Request) {
  // What a phone adds when it has just been sent an announcement (src/mobile/conference.ts).
  const news = new URL(request.url).searchParams.has("after")
  return Response.json(await readConference(news))
}
