import { absolute } from "@/lib/site"

export function GET() {
  const sitemap = absolute("/sitemap.xml")
  return new Response(`User-agent: *\nAllow: /\n${sitemap ? `\nSitemap: ${sitemap}\n` : ""}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
