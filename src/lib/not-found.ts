import { setResponseHeaders } from "expo-server"

/** For a loader that found nothing: its page says so, and worker.ts answers 404. */
export function notFound() {
  setResponseHeaders({ "X-Not-Found": "1" })
  return null
}
