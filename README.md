# Nohead conference starter

![The home page of Small Corrections: the conference's name in heavy dark green letters over an old map of Porto, its land printed in yellow and its water in sea green, with the dates and the venue underneath](.github/preview.webp)

A conference's website built with [Expo](https://expo.dev) on [Cloudflare Workers](https://workers.cloudflare.com), for content kept in [Nohead](https://nohead.io): the programme, its speakers, its rooms, and what has changed since it was printed. Copy it, connect it to your own Nohead project, and replace the conference with your own.

The demo is Small Corrections, two days in Porto about maps in use and the people who keep them right. The history in it is real; the conference, its venue and its speakers are invented.

> The attendees' app comes next, in this same project: the content model and the demo already hold what it needs. So far this is the website.

## What it shows

- **The programme as a timetable**, one for each day: a column for each room and a row for the time, so a long workshop is a tall box and two sessions at once stand side by side. On a phone it's a list, with a bar beside the sessions that overlap. The rooms, the days and the hours all come from the content.
- **A page for each session:** its description, written as rich text and read as HTML, its speakers, what else is on at the same time, and the questions your team has published.
- **Changes in plain sight:** an announcement about a session shows on its page and in the programme, numbered in the order they came, and a cancelled session is struck through instead of disappearing.
- **The speakers**, on a page of their own and one for each, coloured by the day they speak.
- **The venue and an about page**, [`venue.tsx`](src/website/venue.tsx) and [`about.tsx`](src/website/about.tsx). They're written in code, since they're your own to tell. For your conference, start with [`site.ts`](src/lib/site.ts), which has the name, the address and the tickets, then rewrite these two, [`home.tsx`](src/website/home.tsx), the notes in [`programme.tsx`](src/website/programme.tsx), the footer in [`layout.tsx`](src/website/layout.tsx) and the name in [`lockup.tsx`](src/website/lockup.tsx).
- **Ready to be found and shared:** a sitemap, `robots.txt`, the conference and its sessions as structured data, and a share image on every page: a session's picture, a speaker's portrait, and [`public/images/share.jpg`](public/images/share.jpg) elsewhere.
- **No JavaScript to download:** the pages are HTML and CSS ([below](#how-the-website-works)).

The site reads its content from Nohead in one place, [`src/lib/content.ts`](src/lib/content.ts), with [`@nohead/sdk`](https://github.com/nohead-io/nohead-typescript), and shows images through Nohead's [image CDN](https://docs.nohead.io/guides/images), which resizes them for each place they appear.

## The content model

[`nohead.schema.yaml`](nohead.schema.yaml) is the Nohead project's content model as code. It has five collections, which is what a project on the Free plan holds:

| Collection | What it's for |
|---|---|
| `sessions` | The programme: talks, workshops, walks, meals and breaks, each with its times, room and speakers |
| `speakers` | Everyone who speaks, with a photo and a short bio |
| `rooms` | Where things happen, and how to find it. Their order is the order of the programme's columns |
| `announcements` | News and changes, each about a session or the whole conference |
| `questions` | Attendees' questions about a session. They wait unpublished until somebody reads them, and publishing one shows it with its session |

[Create a project](https://app.nohead.io), then push the model to it with the [Nohead CLI](https://github.com/nohead-io/nohead-cli) ([Schema as code](https://docs.nohead.io/guides/schema-as-code)):

```bash
pnpm install
pnpm nohead login
pnpm nohead schema diff         # what would change
pnpm nohead schema push --yes   # change it
```

`pnpm nohead schema types` writes a TypeScript interface for each collection from the file, to [`nohead-types.d.ts`](nohead-types.d.ts), which types what the server reads and the seed's files ([Typed record data](https://docs.nohead.io/sdks/typescript#typed-record-data)). Run it after changing the model: CI fails while the two differ.

Times are kept and shown in the conference's own time zone. To hold yours somewhere else, change `Europe/Lisbon` in the schema's three date fields and in [`src/lib/dates.ts`](src/lib/dates.ts).

## The demo content

[`scripts/seed.ts`](scripts/seed.ts) uploads the demo content in `seed/` to a project, with its pictures. Push the schema first, then run it with an API key that has the `records:read`, `records:write` and `assets:write` scopes, and **Published records only** off:

```bash
NOHEAD_API_KEY=... pnpm seed
```

It creates what's missing and leaves what's already there alone, so running it again is safe. Four of the six announcements stay unpublished, for the days of the conference: publish one, such as the workshop's new room (and change the session's room to match), and see it on the website. Once the dates have passed, `pnpm seed:dates` moves the whole conference forward by 18 weeks. It changes nothing before then, so it can run on a schedule.

[`seed/README.md`](seed/README.md) has the facts the sessions are built on.

## Keys

The website needs one key from your Nohead project, set in `.env` (copy [`.env.example`](.env.example)):

- **`NOHEAD_API_KEY`**, an [API key](https://docs.nohead.io/guides/api-keys) of its own: in the web app, under **API keys**, create one with **Published records only** on and the **Read records** and **Read assets** scopes. Only the server uses it.

The site's address, such as `https://example.com`, goes in [`wrangler.jsonc`](wrangler.jsonc) as `SITE_URL`, for its canonical links, sitemap and default share image. It can wait until you know it: without it, the pages leave out the canonical links and that image.

## Deploying to Cloudflare Workers

Push the schema and seed the project first ([above](#the-content-model)). Then deploy with the button, which copies this repository into your GitHub account, creates the Worker, deploys on every push, and asks for the [key](#keys):

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nohead-io/starter-conference-expo)

Or build the site and deploy it yourself with [Wrangler](https://developers.cloudflare.com/workers/wrangler/), which [`wrangler.jsonc`](wrangler.jsonc) configures:

```bash
pnpm build
pnpm wrangler deploy
```

The first deploy creates the Worker. Then set the [key](#keys), which it asks for:

```bash
pnpm wrangler secret put NOHEAD_API_KEY
```

## How the website works

**Expo renders each page on the server.** A file in [`src/app`](src/app) is a route: its `loader` reads the content, and the page it names, in [`src/website`](src/website), turns it into HTML. Keep every read from Nohead in a loader or an API route: anything a component imports can end up in the browser.

**A change shows within a minute and a half.** Cloudflare keeps each page at its edge for 30 seconds, then goes on showing it for up to 30 more while it fetches a new one ([`worker.ts`](worker.ts)). The Worker also remembers what it reads from Nohead for 30 seconds ([`content.ts`](src/lib/content.ts)). There's nothing to rebuild and no webhook to set up. If Nohead can't be reached, visitors go on seeing the last good page.

**Visitors download no JavaScript.** Nothing on these pages needs it, and React and Expo's router would add about 300 KB to each first visit. [`+html.tsx`](src/app/+html.tsx) leaves their scripts out of what's deployed, while `pnpm dev` keeps them, for Fast Refresh. If you add something interactive, set `hydrate` to `true` in that file, and take out the line in `worker.ts` that drops Expo's own script.

## Development

It needs Node 26 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev             # http://localhost:8081
pnpm check           # types
pnpm lint            # ESLint
pnpm format          # Prettier
```

`pnpm preview` builds the site and runs it at `http://localhost:8787` on the Workers runtime, as it's deployed, apart from the edge cache.

## Credits

The typeface is [Anek Latin](https://fonts.google.com/specimen/Anek+Latin) by Ek Type, under the [SIL Open Font License](public/fonts/OFL.txt). The sessions' pictures and the maps are historical and free to use, and the speakers' portraits are AI-generated, from [UI Faces](https://uifaces.co): they are not real people. [`seed/images/README.md`](seed/images/README.md) lists them all.

## License

[MIT](LICENSE).
