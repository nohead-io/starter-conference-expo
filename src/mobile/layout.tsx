import { Stack, ThemeProvider, DarkTheme, DefaultTheme } from "expo-router"
import { useFonts } from "expo-font"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import { useEffect, useState } from "react"
import { ActivityIndicator, StyleSheet, useColorScheme, View } from "react-native"
import { site } from "@/lib/site"
import { Button } from "./button"
import { refresh, useCopy, useFreshConference } from "./conference"
import { Notifications } from "./push"
import { OnInk, Text } from "./text"
import { darkest, fonts, gutter, inks, useColors } from "./theme"

SplashScreen.preventAutoHideAsync()

export default function Layout() {
  const [loaded, error] = useFonts(fonts)
  const { copy } = useCopy()
  const colors = useColors()
  const theme = useColorScheme() === "dark" ? DarkTheme : DefaultTheme
  const ready = loaded || error !== null
  useFreshConference()
  useEffect(() => {
    if (ready) SplashScreen.hide()
  }, [ready])

  if (!ready) return null
  if (!copy) return <FirstTime />
  return (
    <ThemeProvider
      value={{
        ...theme,
        colors: { ...theme.colors, background: colors.paper, card: colors.paper, text: colors.text },
      }}
    >
      {/* Follows the phone's light or dark mode, where a screen doesn't start with ink. */}
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          title: "",
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <Notifications />
    </ThemeProvider>
  )
}

/** Before the app has read the conference for the first time: the only moment it can't do without a signal. */
function FirstTime() {
  const { failed } = useCopy()
  const [trying, setTrying] = useState(false)
  const again = async () => {
    setTrying(true)
    await refresh()
    setTrying(false)
  }
  return (
    <OnInk>
      <StatusBar style="dark" />
      <View style={styles.first}>
        <Text kind="poster">{site.name.replace(" ", "\n")}</Text>
        {failed && !trying ? (
          <>
            <Text kind="lead">
              The programme couldn’t be downloaded. The app needs a connection the first time, and after that
              it works without one.
            </Text>
            <Button onPress={again}>Try again</Button>
          </>
        ) : (
          <ActivityIndicator
            color={darkest}
            style={styles.wait}
            accessibilityLabel="Downloading the programme"
          />
        )}
      </View>
    </OnInk>
  )
}

const styles = StyleSheet.create({
  first: { flex: 1, justifyContent: "center", gap: 24, padding: gutter, backgroundColor: inks.yellow },
  wait: { alignSelf: "flex-start" },
})
