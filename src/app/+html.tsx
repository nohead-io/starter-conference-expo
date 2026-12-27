import { useServerDocumentContext } from "expo-router/html"
import { Children, isValidElement, type ReactNode } from "react"

const development = process.env.NODE_ENV === "development"

/**
 * The website is HTML and CSS, so visitors download no JavaScript: React only
 * renders it, on the server. In development its scripts stay, for Fast Refresh.
 * To make pages interactive in the browser, set it to `true`, and keep Expo's
 * inline script in worker.ts.
 */
const hydrate = development

/** Drops React's scripts and React Native's stylesheet from the head. */
function withoutReact(headNodes: ReactNode) {
  return Children.toArray(headNodes).filter((node) => {
    if (!isValidElement<{ as?: string; id?: string }>(node)) return true
    return node.props.as !== "script" && node.props.id !== "react-native-stylesheet"
  })
}

export default function Html({ children }: { children: ReactNode }) {
  const { htmlAttributes, headNodes, bodyAttributes, bodyNodes } = useServerDocumentContext()
  return (
    <html lang="en-GB" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <link
          rel="preload"
          href="/fonts/anek-latin-latin-wdth-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {hydrate ? headNodes : withoutReact(headNodes)}
      </head>
      <body {...bodyAttributes}>
        {children}
        {hydrate && bodyNodes}
      </body>
    </html>
  )
}
