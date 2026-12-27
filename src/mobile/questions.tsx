import { useIsFocused } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { AccessibilityInfo, Alert, StyleSheet, TextInput, View, type TextInputProps } from "react-native"
import type { Session } from "@/lib/content"
import { Button } from "./button"
import { now } from "./clock"
import { useConference } from "./conference"
import { draftOf, send, useOutcome, write } from "./drafts"
import { ios } from "./screen"
import { OnBlock, Text, useSurface } from "./text"
import { gutter, useColors } from "./theme"

/** The questions your team has published for a session, and a form to ask one, until the session is over. */
export function Questions({ session }: { session: Session }) {
  const { questions, asking } = useConference()
  const colors = useColors()
  // As it was when the screen opened: the form doesn't go while someone is writing in it.
  const [over] = useState(() => Date.parse(session.ends_at) <= now())
  const published = questions.filter((question) => question.session === session.id)
  return (
    <>
      {published.length > 0 && (
        <OnBlock>
          <View style={[styles.published, { backgroundColor: colors.block }]}>
            <Text kind="strong" accessibilityRole="header">
              Questions
            </Text>
            {published.map(({ id, question, name }) => (
              <View key={id} accessible style={styles.question}>
                <Text kind="headline" accessibilityRole="text">
                  {question}
                </Text>
                {name && <Text>{name}</Text>}
              </View>
            ))}
          </View>
        </OnBlock>
      )}
      {asking && !over && !session.cancelled && session.speakers.length > 0 && <Ask session={session.id} />}
    </>
  )
}

function Ask({ session }: { session: string }) {
  const { sending, sent, error, asked = 0 } = useOutcome(session)
  const focused = useIsFocused()
  const watched = useRef(focused)
  useEffect(() => {
    watched.current = focused
    return () => {
      watched.current = false
    }
  }, [focused])

  const submit = async () => {
    const outcome = await send(session)
    const message = outcome.sent ? SENT : outcome.error
    if (!message) return
    // Someone who has gone on to another screen would think it was sent.
    if (outcome.error && !watched.current) Alert.alert("Your question", message)
    // Android reads the message out by itself, as a live region.
    else if (ios) AccessibilityInfo.announceForAccessibility(message)
  }
  const message = sent ? SENT : error
  return (
    <View style={styles.ask}>
      <Text kind="headline">Ask a question</Text>
      <Text>
        Somebody reads every question first. The ones they publish show here for everyone, with the name you
        give.
      </Text>
      {/* With another key the fields start again from the draft: once it's sent, and after another screen,
          where the same session may have been open. */}
      <View key={`${asked} ${focused}`} style={styles.fields}>
        <Field
          label="Your question"
          defaultValue={draftOf(session).question}
          onChangeText={(question) => write(session, { question })}
          editable={!sending}
          maxLength={300}
          multiline
          style={styles.tall}
        />
        <Field
          label="Your name, if you like"
          defaultValue={draftOf(session).name}
          onChangeText={(name) => write(session, { name })}
          editable={!sending}
          maxLength={80}
          autoComplete="name"
          autoCorrect={false}
        />
      </View>
      <Button onPress={submit} busy={sending}>
        {sending ? "Sending" : "Send"}
      </Button>
      <View accessibilityLiveRegion="polite">
        {message ? (
          <Text kind="strong" color={error ? "change" : "text"}>
            {message}
          </Text>
        ) : null}
      </View>
    </View>
  )
}

const SENT = "Your question was sent. Thank you."

function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  const { text } = useSurface()
  return (
    <View style={styles.field}>
      {/* The input says it too, so VoiceOver and TalkBack skip this one. */}
      <Text kind="strong" accessible={false} importantForAccessibility="no">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        selectionColor={text}
        style={[styles.input, { borderColor: text, color: text }, style]}
        {...props}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  published: { marginTop: 40, gap: 26, paddingHorizontal: gutter, paddingTop: 26, paddingBottom: 30 },
  question: { gap: 8 },
  ask: { gap: 16, paddingHorizontal: gutter, paddingTop: 40 },
  fields: { gap: 16 },
  field: { gap: 6 },
  input: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    borderWidth: 2,
    fontFamily: "AnekLatin-Text",
    fontSize: 18,
  },
  tall: { minHeight: 112, textAlignVertical: "top" },
})
