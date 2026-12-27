import { readConference } from "@/lib/content"

/** Everything the app shows. Cloudflare keeps the answer as it does the pages (worker.ts). */
export async function GET() {
  return Response.json(await readConference())
}
