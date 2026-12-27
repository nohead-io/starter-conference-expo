import { useColorScheme } from "react-native"
import type { Ink } from "@/lib/programme"

/** The website's inks (src/website/global.css), the same in light and dark. */
export const inks: Record<Ink | "both", string> = { yellow: "#ffc61e", sea: "#76d1bf", both: "#76a216" }
/** Text, and the shadows of photos. */
export const darkest = "#08322b"

export const light = { paper: "#ffffff", text: darkest, soft: "#3e5f58", change: "#b8006f", block: darkest }
const dark: typeof light = {
  paper: "#0b2a25",
  text: "#eef4ec",
  soft: "#b9ccc3",
  change: "#ff7ac6",
  block: "#164a40",
}

/** On an ink everything is printed in the darkest colour, in dark mode too, and changes in a darker magenta that reads on it. */
export const onInk = { ...light, soft: darkest, change: "#7d004c" }

/** On the dark block that holds the questions, in both modes. */
export const onBlock = { ...dark, text: "#ffffff", soft: "#ffffff" }

export const useColors = () => (useColorScheme() === "dark" ? dark : light)

/** Cut from the website's Anek Latin, as phones can't vary a font's width: see assets/fonts/README.md. */
export const fonts = {
  "AnekLatin-Display": require("../../assets/fonts/AnekLatin-Display.ttf"),
  "AnekLatin-Text": require("../../assets/fonts/AnekLatin-Text.ttf"),
  "AnekLatin-TextBold": require("../../assets/fonts/AnekLatin-TextBold.ttf"),
}

/** The space at the screen's sides. */
export const gutter = 18
