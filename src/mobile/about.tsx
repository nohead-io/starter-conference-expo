import { Redirect } from "expo-router"

/** The website has a page for this. In the app, what it says is on the Venue tab. */
export default function About() {
  return <Redirect href="/venue" />
}
