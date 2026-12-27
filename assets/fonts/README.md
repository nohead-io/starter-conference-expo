# The app's fonts

Three cuts of [Anek Latin](https://fonts.google.com/specimen/Anek+Latin) by Ek Type, under the [SIL Open Font License](../../public/fonts/OFL.txt). The website uses the variable font, whose width and weight can be anything in between. iOS and Android can't set a font's width, so each cut fixes both:

| File | Width | Weight | For |
|---|---|---|---|
| `AnekLatin-Display.ttf` | 82 | 800 | Titles |
| `AnekLatin-Text.ttf` | 100 | 400 | Text |
| `AnekLatin-TextBold.ttf` | 100 | 700 | Bold text |

They were made from `public/fonts/` with [fontTools](https://github.com/fonttools/fonttools) (`instantiateVariableFont`, then the Latin and Latin Extended files merged), and cover the languages those two cover.
