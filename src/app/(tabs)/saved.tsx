import { notFound } from "@/lib/not-found"

export { default } from "#screens/saved"

/** The website has no saved sessions, so the page is only in the app. */
export const loader = notFound
