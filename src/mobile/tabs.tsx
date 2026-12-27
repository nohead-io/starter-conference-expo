import { NativeTabs } from "expo-router/native-tabs"
import { useState } from "react"
import { useUnseen } from "./news"
import { ios } from "./screen"
import { darkest, inks, light, onInk, useColors } from "./theme"

export default function Tabs() {
  const unseen = useUnseen()
  const [tab, setTab] = useState("index")
  // The programme is all ink, in dark mode too, and iOS's tab bar is glass: there it stays light, or its
  // labels would be white on yellow.
  const inked = ios && tab === "programme/index"
  const own = useColors()
  const colors = inked ? light : own
  return (
    <NativeTabs
      tintColor={colors.text}
      backgroundColor={colors.paper}
      indicatorColor={inks.yellow}
      iconColor={{
        default: colors.soft,
        selected: process.env.EXPO_OS === "android" ? darkest : colors.text,
      }}
      labelStyle={{ default: { color: colors.soft }, selected: { color: colors.text } }}
      badgeBackgroundColor={onInk.change}
      labelVisibilityMode="labeled"
      screenListeners={({ route }) => ({ focus: () => setTab(route.name) })}
      unstable_nativeProps={{ colorScheme: inked ? "light" : "inherit" }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: "clock", selected: "clock.fill" }} md="schedule" />
        <NativeTabs.Trigger.Label>Now</NativeTabs.Trigger.Label>
        {unseen > 0 && <NativeTabs.Trigger.Badge>{String(unseen)}</NativeTabs.Trigger.Badge>}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="programme/index">
        <NativeTabs.Trigger.Icon sf="list.bullet" md="view_agenda" />
        <NativeTabs.Trigger.Label>Programme</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="saved">
        <NativeTabs.Trigger.Icon sf={{ default: "bookmark", selected: "bookmark.fill" }} md="bookmark" />
        <NativeTabs.Trigger.Label>Saved</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="speakers/index">
        <NativeTabs.Trigger.Icon sf={{ default: "person.2", selected: "person.2.fill" }} md="group" />
        <NativeTabs.Trigger.Label>Speakers</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="venue">
        <NativeTabs.Trigger.Icon sf={{ default: "map", selected: "map.fill" }} md="map" />
        <NativeTabs.Trigger.Label>Venue</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
