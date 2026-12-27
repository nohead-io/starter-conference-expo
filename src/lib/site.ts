/** What the website says about itself, apart from the content in Nohead: change it for your own conference. */
export const site = {
  name: "Small Corrections",
  tagline: "Two days on maps in use, and the people who keep them right.",
  description:
    "A two-day conference in Porto about maps in use, with a chart corrector, a river pilot, a bus route mapper, a farmer and ten others who find out when a map is wrong.",
  venue: "Litografia Valdrez",
  city: "Porto",
  country: "PT",
  email: "hello@smallcorrections.example",
  tickets: {
    url: "https://tickets.smallcorrections.example",
    price: "€95",
    // The same price, for search engines.
    amount: 95,
    currency: "EUR",
  },
}

/**
 * A page's whole address, for canonical links, share images and the sitemap.
 * It's nothing until SITE_URL is set, in wrangler.jsonc. A Worker has its
 * variables only once there's a request, so it's read here each time.
 */
export function absolute(path: string) {
  const url = process.env.SITE_URL?.replace(/\/$/, "")
  return url ? `${url}${path === "/" ? "" : path}` : undefined
}
