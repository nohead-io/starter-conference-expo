import { useLoaderData } from "expo-router"
import type { loader } from "@/app/(tabs)/venue"
import { site } from "@/lib/site"
import { Meta } from "./meta"
import styles from "./venue.module.css"

export default function Venue() {
  const rooms = useLoaderData<typeof loader>()
  return (
    <>
      <Meta
        title="Venue and travel"
        description="How to get to Litografia Valdrez in Massarelos, Porto, how to find your way around it, and what to know about steps and the lift."
        path="/venue"
      />
      <div className={styles.head}>
        <h1>{site.venue}</h1>
        <figure>
          <img
            src="/images/venue-stone.webp"
            alt="A black and white photograph of a printer in an apron leaning over a large lithographic stone on a press, in a workshop with more stones behind him."
            width={1600}
            height={1066}
          />
          <figcaption>
            Not here, but the same work: lithographic printing stones for map-making. US Geological Survey.
          </figcaption>
        </figure>
      </div>

      <section className={styles.intro}>
        <p>A former printworks in Massarelos, one street up from the river.</p>
        <p>
          The Valdrez family printed here from 1889 to 1994: port labels, sardine tins, tram timetables, and a
          few maps. When the works closed, the printing stones were too heavy to be worth moving, so about
          1,100 of them are still here, on racks along three walls of the Stone Room. A neighbourhood
          association runs the building now and lets it out for weddings, rehearsals and this.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Getting here</h2>
        <p className={styles.doors}>Doors open at 9:00 on both days.</p>
        <dl>
          <div>
            <dt>From the airport</dt>
            <dd>
              Take the metro, line E, to Casa da Música. It’s about 25 minutes on foot from there, downhill
              towards the river.
            </dd>
          </div>
          <div>
            <dt>From the centre</dt>
            <dd>
              Tram 1 runs along the river from Infante and stops at the Tram Museum (
              <span lang="pt">Museu do Carro Elétrico</span>) in Massarelos. It’s a small old tram, it fills
              up, and it can’t take wheelchairs. Bus 500 stops there too. On foot, the riverside takes about
              half an hour and is flat.
            </dd>
          </div>
          <div>
            <dt>By car</dt>
            <dd>Please don’t. The streets are narrow and there’s nowhere to park.</dd>
          </div>
        </dl>
      </section>

      <figure className={styles.plan}>
        <img
          src="/images/venue-plan.webp"
          alt="A hand-coloured 1892 plan of Massarelos in Porto, with pink houses, small gardens, and a tree-lined river road beside the blue edge of the Douro."
          width={1600}
          height={1066}
          loading="lazy"
        />
        <figcaption>
          Massarelos on the famous 1892 plan of Porto. The Valdrez family did not print it. People have asked
          since at least 1953, when somebody began to keep count in pencil inside the door of the paper store.
        </figcaption>
      </figure>

      <section className={styles.section}>
        <h2>Finding your way around</h2>
        <dl>
          {rooms.map((room) => (
            <div key={room.slug} id={room.slug}>
              <dt>{room.name}</dt>
              <dd>{room.directions}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.access}>
        <h2>Access</h2>
        <div className="prose">
          <p>
            The Press Hall, the Stone Room, the yard and the toilets are all on the ground floor and can be
            reached without steps. The Drying Loft is up 41 steps, or by the goods lift, which is original and
            breaks down now and then. If you can’t use the stairs and want a session in the loft, write to us
            before you come and we’ll move it downstairs.
          </p>
          <p>
            There’s an induction loop in the Press Hall. The talks in Portuguese and Galician have an
            interpreter.
          </p>
          <p>
            Write to <a href={`mailto:${site.email}`}>{site.email}</a> about anything else.
          </p>
        </div>
      </section>
    </>
  )
}
