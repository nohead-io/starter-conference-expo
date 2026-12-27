import { imageUrl } from "@nohead/sdk/images"
import type { Session } from "@/lib/content"
import { absolute, site } from "@/lib/site"

/** Structured data for search engines, about the conference or one of its sessions. */
export function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data })
  return (
    // A "<" in the content can't end the script early.
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />
  )
}

const location = {
  "@type": "Place",
  name: site.venue,
  address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: site.country },
}

export function conferenceEvent(sessions: Session[]) {
  return {
    "@type": "Event",
    name: site.name,
    description: site.description,
    startDate: sessions[0]?.starts_at,
    // The session that starts last may not be the last to end.
    endDate: sessions.toSorted((a, b) => Date.parse(a.ends_at) - Date.parse(b.ends_at)).at(-1)?.ends_at,
    url: absolute("/"),
    location,
    organizer: { "@type": "Organization", name: site.name, url: absolute("/") },
    offers: {
      "@type": "Offer",
      url: site.tickets.url,
      price: site.tickets.amount,
      priceCurrency: site.tickets.currency,
    },
  }
}

export function sessionEvent(session: Session) {
  return {
    "@type": "Event",
    name: session.title,
    description: session.summary,
    startDate: session.starts_at,
    endDate: session.ends_at,
    eventStatus: `https://schema.org/${session.cancelled ? "EventCancelled" : "EventScheduled"}`,
    url: absolute(`/programme/${session.slug}`),
    image: session.image ? imageUrl(session.image, { width: 1600, format: "jpeg" }) : undefined,
    location: session.room ? { ...location, name: `${session.room.name}, ${site.venue}` } : location,
    performer: session.speakers.map(({ name, slug }) => ({
      "@type": "Person",
      name,
      url: absolute(`/speakers/${slug}`),
    })),
    superEvent: { "@type": "Event", name: site.name, url: absolute("/") },
  }
}
