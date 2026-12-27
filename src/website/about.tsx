import styles from "./about.module.css"
import { Meta } from "./meta"

export default function About() {
  return (
    <article className={styles.about}>
      <Meta
        title="About"
        description="Who runs Small Corrections, how it works, and what’s invented."
        path="/about"
      />
      <h1>About</h1>
      <div className="prose">
        <p>
          Small Corrections is run by a few volunteers in Porto who like maps and don’t make a living from
          them. This is the third one. Sixty-one people came to the first, and there was one kettle.
        </p>
        <p>
          The name is off a sea chart. Admiralty charts used to have a line at the bottom left that began
          “Small corrections”, followed by the number of every one that had been made.
        </p>
        <h2>How it works</h2>
        <ul>
          <li>
            <strong>Talks</strong> are 35 to 40 minutes, questions included.
          </li>
          <li>
            <strong>Workshops</strong> have twenty places each. The lists are on paper, by the doors to the
            yard, and open when the doors do on the morning of the workshop.
          </li>
          <li>
            <strong>Questions</strong> for a speaker can be sent from the app, before a session or during it.
            Somebody reads them first, and the ones we publish show with the session.
          </li>
          <li>
            <strong>The language</strong> is English. Olímpia and Albertina speak in Portuguese and Amparo in
            Galician, with an interpreter beside them.
          </li>
          <li>
            <strong>A pencil</strong> comes with your ticket, instead of a bag.
          </li>
        </ul>
        <h2>Being here</h2>
        <p>
          Be kind, and let people finish. If someone makes you or anyone else uncomfortable, tell a volunteer
          with a yellow badge. They’ll deal with it straight away, and you don’t have to explain it twice.
        </p>
        {/* For your own conference, take this out. */}
        <h2>What’s invented</h2>
        <p>
          Small Corrections, Litografia Valdrez and all fourteen speakers are made up. They’re the demo
          content of a <a href="https://github.com/nohead-io/starter-conference-expo">starter</a> for{" "}
          <a href="https://nohead.io">Nohead</a>. The history is real: the chart corrections, the directions
          off Ben Nevis, the Mountains of Kong, the 1929 cable breaks, Porto’s sewer and the vanishing peat
          all happened. The speakers’ portraits are AI-generated, from{" "}
          <a href="https://uifaces.co">UI Faces</a>.
        </p>
      </div>
    </article>
  )
}
