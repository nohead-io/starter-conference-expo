import { imageUrl } from "@nohead/sdk/images"
import type { Image } from "@/lib/content"
import { absolute, site } from "@/lib/site"

interface Props {
  /** The page's own title. Without one, the conference's name and tagline. */
  title?: string
  description: string
  path: string
  /** The picture for link previews. Without one, the conference's own. */
  image?: Image | null
}

/**
 * A page's title and link preview. React moves these tags to the <head>. Expo's
 * generateMetadata can't see what the loader read, so it would read it again.
 */
export function Meta({ title, description, path, image }: Props) {
  const url = absolute(path)
  const picture = image
    ? imageUrl(image, { width: 1200, height: 630, fit: "cover", format: "jpeg" })
    : absolute("/images/share.jpg")
  return (
    <>
      <title>{title ? `${title} · ${site.name}` : `${site.name}: ${site.tagline}`}</title>
      <meta name="description" content={description} />
      {url && <link rel="canonical" href={url} />}
      <meta property="og:title" content={title ?? site.name} />
      <meta property="og:description" content={description} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content="website" />
      {url && <meta property="og:url" content={url} />}
      {picture && <meta property="og:image" content={picture} />}
      {picture && <meta property="og:image:alt" content={image?.alt ?? site.name} />}
      <meta name="twitter:card" content={picture ? "summary_large_image" : "summary"} />
    </>
  )
}
