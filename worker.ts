// The Cloudflare Worker that renders the website: it runs what `expo export`
// put in dist/server, and says how long Cloudflare may keep each page.
import { createRequestHandler } from "expo-server/adapter/workerd"
import { push, type PushEnv } from "./push"

export { Push } from "./push"

const render = createRequestHandler({ build: "." })
// Loads the pages when the Worker starts, not during someone's first request.
await render.preload()

/**
 * Cloudflare keeps a page for 30 seconds, then for up to 30 more while it
 * fetches a new one. What that one shows was read in the last 30 (content.ts),
 * so a change in Nohead shows within a minute and a half. If Nohead can't be
 * reached, Cloudflare goes on showing the last good page.
 */
const EDGE = "max-age=30, stale-while-revalidate=30"

type Env = Parameters<typeof render>[1] &
  PushEnv & {
    /** The rate limit in wrangler.jsonc. */
    WRITES: { limit(options: { key: string }): Promise<{ success: boolean }> }
  }
type Context = Parameters<typeof render>[2]

export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    if (new URL(request.url).pathname.startsWith("/api/push")) return push(request, env)

    const read = request.method === "GET" || request.method === "HEAD"
    if (!read) {
      const { success } = await env.WRITES.limit({ key: request.headers.get("CF-Connecting-IP") ?? "" })
      if (!success) {
        const error = "Too many questions are coming from this network. Try again in a minute."
        return Response.json({ error }, { status: 429 })
      }
    }

    let response: Response
    try {
      response = await render(request, env, ctx)
    } catch (error) {
      response = new Response(String(error), { status: 500 })
    }

    const html = response.headers.get("Content-Type")?.startsWith("text/html")
    if (read && (response.ok || (response.status === 404 && html))) {
      const body = html ? await response.text() : response.body
      // A component threw while it rendered, so part of the page is missing.
      const broken = typeof body === "string" && body.includes("<!--$!-->")
      if (!broken) return page(body, response.headers, response.status)
      response = new Response("A component failed to render: its error is logged above.", { status: 500 })
    }
    // Redirects, a method the address doesn't take, and answers to a question.
    if (response.status < 400 || response.status === 405 || (!read && response.status < 500)) return response

    // Expo passes an error's own status and message on to visitors. They get a
    // plain page instead, and the log gets the reason. As it's a 503,
    // Cloudflare shows the last good page if it has one.
    console.error(
      `${request.method} ${new URL(request.url).pathname}: ${response.status}`,
      await response.text()
    )
    return new Response(ERROR_PAGE, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Retry-After": "30",
        "Cache-Control": "no-store",
      },
    })
  },
}

function page(body: string | ReadableStream | null, from: Headers, status: number) {
  const headers = new Headers(from)
  if (typeof body === "string") {
    // What React needs to take the page over in the browser, which it doesn't
    // here (src/app/+html.tsx): it repeats the page's content.
    body = body.replace(/<script id="_R_">.*?<\/script>/s, "")
    headers.delete("Content-Length")
    // A loader that found nothing (src/lib/not-found.ts) makes its page a 404.
    if (headers.has("X-Not-Found")) status = 404
  }
  headers.delete("X-Not-Found")
  // Browsers ask Cloudflare each time.
  headers.set("Cache-Control", "public, max-age=0")
  headers.set("Cloudflare-CDN-Cache-Control", EDGE)
  return new Response(body, { status, headers })
}

const ERROR_PAGE = `<!doctype html>
<html lang="en-GB">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>This page can’t be shown right now</title>
<style>
  :root { color-scheme: light dark }
  body { margin: 0; padding: 12vh 6vw; background: #ffc61e; color: #08322b; font: 1.25rem/1.4 "Arial Narrow", Arial, sans-serif }
  h1 { font-size: clamp(2.5rem, 9vw, 7rem); line-height: .9; margin: 0 0 1.5rem }
</style>
<h1>This page can’t be shown right now</h1>
<p>Something went wrong on our side. Please try again in a minute.</p>
</html>`
