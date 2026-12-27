import "./global.css"
import { Slot, usePathname } from "expo-router"
import { site } from "@/lib/site"
import { A } from "./a"
import { Lockup } from "./lockup"
import styles from "./layout.module.css"

const pages = [
  { href: "/programme", name: "Programme" },
  { href: "/speakers", name: "Speakers" },
  { href: "/venue", name: "Venue" },
] as const

export default function Layout() {
  const pathname = usePathname()
  return (
    <>
      <a className={styles.skip} href="#main">
        Skip to the content
      </a>
      <header className={styles.header}>
        <A className={styles.name} href="/" aria-current={pathname === "/" ? "page" : undefined}>
          {site.name}
        </A>
        <nav aria-label="Main">
          <ul>
            {pages.map(({ href, name }) => (
              <li key={href}>
                <A
                  href={href}
                  aria-current={
                    pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "true" : undefined
                  }
                >
                  {name}
                </A>
              </li>
            ))}
          </ul>
        </nav>
        <a className="button" href="/#tickets">
          Tickets, {site.tickets.price}
        </a>
      </header>
      <main id="main" tabIndex={-1}>
        <Slot />
      </main>
      <Footer />
    </>
  )
}

function Footer() {
  return (
    <footer className={styles.footer}>
      <p aria-hidden="true">
        <Lockup />
      </p>
      <div>
        <p>
          {site.venue}, {site.city}
          <br />
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <br />
          <A href="/about">About {site.name}</A>
        </p>
        {/* For your own conference, take this out. */}
        <p>
          {site.name}, {site.venue} and all its speakers are made up: this is a demo, made with{" "}
          <a href="https://nohead.io">Nohead</a> and <a href="https://expo.dev">Expo</a>. The history is real.
          The speakers’ portraits are AI-generated, from <a href="https://uifaces.co">UI Faces</a>.
        </p>
      </div>
    </footer>
  )
}
