import { imageUrl } from "@nohead/sdk/images"
import type { Image } from "@/lib/content"

const WIDTHS = [320, 480, 800, 1200, 1600, 2000]

interface Props {
  image: Image
  /** How wide it's shown, as in <img sizes>. */
  sizes: string
  /** For the page's main picture: it's fetched first, not when it scrolls near. */
  priority?: boolean
  /** When the text beside it already says what it is. */
  decorative?: boolean
  className?: string
}

/** An image from Nohead, at the size the screen needs. */
export function Picture({ image, sizes, priority, decorative, className }: Props) {
  const widths = WIDTHS.filter((width) => width < image.width)
  if (image.width <= 2000) widths.push(image.width)
  const src = (width: number) => imageUrl(image, { width, format: "webp" })
  return (
    <img
      className={className}
      src={src(Math.min(image.width, 1200))}
      srcSet={widths.map((width) => `${src(width)} ${width}w`).join(", ")}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={decorative ? "" : image.alt}
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
    />
  )
}
