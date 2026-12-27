import { Image } from "expo-image"
import { Link, type Href } from "expo-router"
import type { ReactNode } from "react"
import { ScrollView, StyleSheet, Text as NativeText, View } from "react-native"
import type { RichText as Node, Video as Media } from "@/lib/content"
import { pictureSource } from "./pictures"
import { Tap } from "./tap"
import { Text, useSurface } from "./text"

/** Rich text from Nohead, drawn with the phone's own text: every block and mark its editor has. */
export function RichText({ document }: { document: Node }) {
  return <Blocks nodes={document.content} />
}

function Blocks({ nodes = [] }: { nodes?: Node[] }) {
  return (
    <View style={styles.blocks}>
      {nodes.map((node, i) => (
        <Block key={i} node={node} />
      ))}
    </View>
  )
}

function Block({ node }: { node: Node }) {
  const { text } = useSurface()
  switch (node.type) {
    case "paragraph":
      return (
        <Text>
          <Inline nodes={node.content} />
        </Text>
      )
    case "heading":
      return (
        <Text
          kind={node.attrs?.level === 1 ? "headline" : "title"}
          accessibilityRole="header"
          style={styles.heading}
        >
          <Inline nodes={node.content} />
        </Text>
      )
    case "bulletList":
    case "orderedList":
      return node.content?.map((item, i) => (
        <View key={i} style={[styles.item, { borderColor: text }]}>
          {node.type === "orderedList" && <Text kind="strong">{(node.attrs?.start ?? 1) + i}</Text>}
          <View style={styles.fill}>
            <Blocks nodes={item.content} />
          </View>
        </View>
      ))
    case "blockquote":
      return (
        <View style={[styles.quote, { borderColor: text }]}>
          <Blocks nodes={node.content} />
        </View>
      )
    case "codeBlock":
      return (
        <ScrollView horizontal>
          <Text style={styles.code}>{node.content?.map((child) => child.text).join("")}</Text>
        </ScrollView>
      )
    case "image":
      return node.image ? (
        <Image
          source={pictureSource(node.image)}
          style={{ width: "100%", aspectRatio: node.image.width / node.image.height }}
          accessible={!!node.image.alt}
          accessibilityLabel={node.image.alt}
        />
      ) : null
    case "video":
      return node.video ? <Video video={node.video} /> : null
    case "horizontalRule":
      return <View style={[styles.rule, { borderColor: text }]} />
    case "table":
      return node.content?.map((row, i) => (
        <View key={i} style={[styles.row, { borderColor: text }]}>
          {row.content?.map((cell, j) => (
            <View key={j} style={styles.fill}>
              <Blocks nodes={cell.content} />
            </View>
          ))}
        </View>
      ))
    default:
      return node.content ? <Blocks nodes={node.content} /> : null
  }
}

/** A video's poster, if it has one, over a button like the app's others. It opens in the browser, which plays it. */
function Video({ video: { media_url, alt, poster } }: { video: Media }) {
  const { text, paper } = useSurface()
  return (
    <Tap href={media_url as Href} accessibilityLabel={alt ? `Play video: ${alt}` : "Play video"}>
      {poster && (
        <Image
          source={pictureSource(poster)}
          style={{ width: "100%", aspectRatio: poster.width / poster.height }}
        />
      )}
      <Text kind="strong" style={[styles.play, { backgroundColor: text, color: paper }]}>
        Play video
      </Text>
    </Tap>
  )
}

/** Text with its marks, inside a block's own text. */
function Inline({ nodes = [] }: { nodes?: Node[] }): ReactNode {
  return nodes.map((node, i) => {
    if (node.type === "hardBreak") return "\n"
    const marks = new Set(node.marks?.map((mark) => mark.type))
    const href = node.marks?.find((mark) => mark.type === "link")?.attrs?.href
    const lines = [
      (marks.has("underline") || href) && "underline",
      marks.has("strike") && "line-through",
    ].filter(Boolean)
    const style = [
      marks.has("bold") && styles.bold,
      marks.has("italic") && styles.italic,
      marks.has("code") && styles.code,
      { textDecorationLine: (lines.join(" ") || "none") as "none" },
    ]
    return href ? (
      <Link key={i} href={href as Href} style={style}>
        {node.text}
      </Link>
    ) : (
      <NativeText key={i} style={style}>
        {node.text}
      </NativeText>
    )
  })
}

const styles = StyleSheet.create({
  blocks: { gap: 17 },
  fill: { flex: 1 },
  heading: { marginTop: 12 },
  item: { flexDirection: "row", gap: 12, marginBottom: -7, paddingTop: 10, borderTopWidth: 2 },
  quote: { paddingLeft: 14, borderLeftWidth: 4 },
  code: { fontFamily: process.env.EXPO_OS === "ios" ? "Menlo" : "monospace", fontSize: 15 },
  play: { alignSelf: "flex-start", paddingHorizontal: 18, paddingTop: 14, paddingBottom: 11 },
  rule: { borderTopWidth: 2 },
  row: { flexDirection: "row", gap: 12, marginBottom: -7, paddingTop: 10, borderTopWidth: 1 },
  bold: { fontFamily: "AnekLatin-TextBold" },
  italic: { fontStyle: "italic" },
})
