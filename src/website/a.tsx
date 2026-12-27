import type { Href } from "expo-router"
import type { AnchorHTMLAttributes } from "react"

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: Extract<Href, string> }

/** A link to a page of the website: a plain <a>, checked against the pages in src/app. */
export function A(props: Props) {
  return <a {...props} />
}
