# Nohead conference starter

![The home page of Small Corrections: the conference's name in heavy dark green letters over an old map of Porto, its land printed in yellow and its water in sea green, with the dates and the venue underneath](.github/preview.webp)

A conference's website and its attendees' app in one [Expo](https://expo.dev) project, with the website on [Cloudflare Workers](https://workers.cloudflare.com) and the app on iOS and Android, for content kept in [Nohead](https://nohead.io): the programme, its speakers, its rooms, and what has changed since it was printed. Copy it, connect it to your own Nohead project, and replace the conference with your own.

The demo is Small Corrections, two days in Porto about maps in use and the people who keep them right. The history in it is real; the conference, its venue and its speakers are invented.

The website is live at [starter-conference.nohead.io](https://starter-conference.nohead.io).

## What the website shows

- **The programme as a timetable**, one for each day: a column for each room and a row for the time, so a long workshop is a tall box and two sessions at once stand side by side. On a phone it's a list, with a bar beside the sessions that overlap. The rooms, the days and the hours all come from the content.
- **A page for each session:** its description, written as rich text and read as HTML, its speakers, what else is on at the same time, and the questions your team has published.
- **Changes in plain sight:** an announcement about a session shows on its page and in the programme, numbered in the order they came, and a cancelled session is struck through instead of disappearing.
- **The speakers**, on a page of their own and one for each, coloured by the day they speak.
- **The venue and an about page**, [`venue.tsx`](src/website/venue.tsx) and [`about.tsx`](src/website/about.tsx). They're written in code, since they're your own to tell.
- **Ready to be found and shared:** a sitemap, `robots.txt`, the conference and its sessions as structured data, and a share image on every page: a session's picture, a speaker's portrait, and [`public/images/share.jpg`](public/images/share.jpg) elsewhere.
- **No JavaScript to download:** the pages are HTML and CSS ([below](#how-the-website-works)).

## What the app shows

![Four of the app's screens: what's on now and next, Saturday's programme with its search, a talk with its time and room, and two saved sessions that say they overlap](.github/app.webp)

- **Now:** what's on, what starts next, and what you saved for later. Before the conference it's the cover, and the first session.
- **The programme**, a day at a time, with a search of its titles, speakers and rooms that doesn't mind accents or a missing signal.
- **Saved sessions**, kept on the phone, without an account. Two that overlap say so.
- **Announcements**, on the first tab, with a badge when there's a new one. One about a session opens it. They can also come as [push notifications](#push-notifications), once you've set those up.
- **Questions:** anyone can ask the speakers of a session one, until it's over. Your team reads it first, and publishing it shows it with the session, in the app and on the website.
- **The speakers and the venue**, and a page for each session and speaker, with the same changes and cancellations as the website.
- **All of it offline** ([below](#how-the-app-works)). It follows the phone's dark mode and text size.

## Where the content comes from

Both read their content from Nohead in one place, [`src/lib/content.ts`](src/lib/content.ts), with [`@nohead/sdk`](https://github.com/nohead-io/nohead-typescript), and show images through Nohead's [image CDN](https://docs.nohead.io/guides/images), which resizes them for each place they appear.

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

[`scripts/seed.ts`](scripts/seed.ts) uploads the demo content in `seed/` to a project, with its pictures. Push the schema first, then run it with a key of its own that can write: under **API keys**, create one with **Published records only** off and the **Read records**, **Write and publish records** and **Upload assets** scopes.

```bash
NOHEAD_SEED_KEY=nohead_sk_... pnpm seed
```

Revoke the key when you're done: the site doesn't use it.

It creates what's missing and leaves what's already there alone, so running it again is safe. Four of the six announcements stay unpublished, for the days of the conference: publish one, such as the workshop's new room (and change the session's room to match), and see it on the website. Once the dates have passed, `pnpm seed:dates` moves the whole conference forward by 18 weeks. It reads `NOHEAD_SEED_KEY` too, and changes nothing before then, so it can run on a schedule.

[`seed/README.md`](seed/README.md) has the facts the sessions are built on.

## Keys

The server needs one key from your Nohead project, an [API key](https://docs.nohead.io/guides/api-keys). In the web app, under **API keys**, choose **New API key**, name it and leave the rest as it is. Set it in `.env` (copy [`.env.example`](.env.example)):

```bash
NOHEAD_API_KEY=nohead_pk_...
```

It can only read, and only what's published. It isn't in the app, which reads the content from your website.

**Questions from attendees** are optional, and take a second API key, `NOHEAD_FORM_KEY`, with **Published records only** off and only the **Write and publish records** scope. Without it, the app leaves the form out: to close the form on a deployed site, run `pnpm wrangler secret delete NOHEAD_FORM_KEY`. The key can't read anything, but it can change and publish any record, so keep it on the server, which picks the fields it sets: someone can only send a question. Each question is a record, read or not, and counts toward your [plan](https://docs.nohead.io/guides/plans-and-usage).

The site's address, such as `https://example.com`, goes in [`wrangler.jsonc`](wrangler.jsonc) as `SITE_URL`, for its canonical links, sitemap and default share image. It can wait until you know it: without it, the pages leave out the canonical links and that image.

## Development

It needs Node 26 or newer, [pnpm](https://pnpm.io), and the project and `.env` from the sections above.

```bash
pnpm dev             # the website, at http://localhost:8081
pnpm ios             # the app, in the iOS Simulator
pnpm android         # the app, in an Android emulator
pnpm check           # types
pnpm lint            # ESLint
pnpm format          # Prettier
```

`pnpm preview` builds the site and runs it at `http://localhost:8787` on the Workers runtime, as it's deployed, apart from the edge cache.

While you work on it, the app opens in [Expo Go](https://expo.dev/go) and reads its content through your own computer. To see it as it is during the conference, start it with a time from your programme to pretend it is:

```bash
EXPO_PUBLIC_NOW=2027-05-14T10:50+01:00 pnpm ios
```

## Make it your own

The programme, the speakers, the rooms and the announcements are content: change them in Nohead. The rest of the demo is in these places, and a comment, "For your own conference, take this out", marks what's only about the demo.

- **The words:** [`site.ts`](src/lib/site.ts) has the name, the tagline, the venue, the email address and the tickets, for the website and the app. Then rewrite what's told in code: [`home.tsx`](src/website/home.tsx), [`venue.tsx`](src/website/venue.tsx), [`about.tsx`](src/website/about.tsx), the notes in [`programme.tsx`](src/website/programme.tsx) and [`not-found.tsx`](src/website/not-found.tsx) on the website, and [`venue.tsx`](src/mobile/venue.tsx) and the cover in [`home.tsx`](src/mobile/home.tsx) in the app.
- **The large name:** [`lockup.tsx`](src/website/lockup.tsx) has its two words, and [`lockup.module.css`](src/website/lockup.module.css) the size of each.
- **The colours:** [`global.css`](src/website/global.css) for the website, with the magentas of its timetable in [`programme.module.css`](src/website/programme.module.css), [`theme.ts`](src/mobile/theme.ts) for the app, and the few in `app.json` and in the error page at the end of [`worker.ts`](worker.ts).
- **The pictures:** `public/images`, `public/apple-touch-icon.png`, the icons and the cover in `assets`, and the map in [`chart.tsx`](src/website/chart.tsx).
- **The names and addresses:** in [`app.json`](app.json) the name, the `slug`, the `scheme`, the two `example.` identifiers and the `origin`, and the Worker's name in [`wrangler.jsonc`](wrangler.jsonc).
- **The time zone:** in the schema and in [`dates.ts`](src/lib/dates.ts) ([above](#the-content-model)).

## Deploying to Cloudflare Workers

Push the schema and seed the project first ([above](#the-content-model)). Then deploy with the button, which copies this repository into your GitHub account, creates the Worker, deploys on every push, and asks for the [keys](#keys). The site runs with only `NOHEAD_API_KEY`.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nohead-io/starter-conference-expo)

Or build the site and deploy it yourself with [Wrangler](https://developers.cloudflare.com/workers/wrangler/), which [`wrangler.jsonc`](wrangler.jsonc) configures:

```bash
pnpm build
pnpm wrangler deploy
```

The first deploy creates the Worker. Then set the [site's key](#keys), which asks for its value:

```bash
pnpm wrangler secret put NOHEAD_API_KEY
```

To let attendees ask questions, do the same for `NOHEAD_FORM_KEY`.

## How the website works

**Expo renders each page on the server.** A file in [`src/app`](src/app) is a route: its `loader` reads the content, and the page it names, in [`src/website`](src/website), turns it into HTML. Keep every read from Nohead in a loader or an API route: anything a component imports can end up in the browser.

**A change shows within a minute and a half.** Cloudflare keeps each page at its edge for 30 seconds, then goes on showing it for up to 30 more while it fetches a new one ([`worker.ts`](worker.ts)). There's nothing to rebuild and no webhook to set up for the website. If Nohead can't be reached, visitors go on seeing the last good page.

**The pages share what they read.** The Worker remembers each list it reads from Nohead for 30 seconds ([`content.ts`](src/lib/content.ts)), so the whole site and the app take about twelve requests a minute while people visit, instead of several for each page. It's a few more when a lot of people come at the same moment, or when Cloudflare runs several Workers, each with a memory of its own. Every request counts toward your [plan](https://docs.nohead.io/guides/plans-and-usage): for fewer, make the times longer in both files.

**Visitors download no JavaScript.** Nothing on these pages needs it, and React and Expo's router would add about 300 KB to each first visit. [`+html.tsx`](src/app/+html.tsx) leaves their scripts out of what's deployed, while `pnpm dev` keeps them, for Fast Refresh. If you add something interactive, set `hydrate` to `true` in that file, and take out the line in `worker.ts` that drops Expo's own script.

## How the app works

**The website and the app share their addresses.** A route in [`src/app`](src/app) names a screen, such as `#screens/venue`, and `imports` in [`package.json`](package.json) finds it in [`src/website`](src/website) for the web and in [`src/mobile`](src/mobile) for a phone. So a new route needs a file in both. What they share, such as the dates and the order of the programme, is in [`src/lib`](src/lib).

**The app keeps a copy of the conference.** It reads all of it in one request, about 15 KB, from [`/api/conference`](<src/app/api/conference+api.ts>) on your website, keeps it on the phone with the pictures, and draws every screen from that copy ([`conference.ts`](src/mobile/conference.ts)). It reads it again when it's opened and every two minutes while it's on the screen. When it can't, it says how old its copy is. Only the first start needs a connection.

**A question goes through your server.** The app sends it to [`/api/questions`](<src/app/api/questions+api.ts>), which creates an unpublished record in Nohead, and Nohead checks its fields. What someone has written stays on the phone until it's sent ([`drafts.ts`](src/mobile/drafts.ts)). If the answer gets lost on the way, sending it again within a day doesn't ask it twice: the phone gives each question an ID, and the server passes it to Nohead as its [idempotency key](https://docs.nohead.io/guides/errors-and-retries). [`worker.ts`](worker.ts) takes 30 questions a minute from one address, as everyone on the venue's Wi-Fi shares one: change the number in [`wrangler.jsonc`](wrangler.jsonc).

**It's drawn with native parts:** the phone's own tab bar and page transitions, and rich text as native text rather than a web page ([`rich-text.tsx`](src/mobile/rich-text.tsx)). A video in it shows as its poster and opens in the phone's browser, so it needs a connection.

## Building the app

The app reads from the website whose address is in [`app.json`](app.json) as `origin`. That's the live demo until you change it, so you can try the app on a simulator before you have a project or a key. For your own conference, deploy the website first and put its address there. Build the app with [EAS Build](https://docs.expo.dev/build/introduction/), or on your own computer with Xcode or Android Studio:

```bash
pnpm expo run:ios --configuration Release
pnpm expo run:android --variant release
```

The first build makes `ios/` and `android/` from `app.json`. After a change to `app.json`, run `pnpm expo prebuild` to make them again. EAS Build asks whether to set up push notifications: answer no, unless you want [them](#push-notifications).

Change `KEY` in [`conference.ts`](src/mobile/conference.ts) if you change what `/api/conference` answers, and keep what older versions of the app read from it: people update when they like.

## Push notifications

They're optional, and off until you set them up. Then the app offers them above the announcements, and publishing an announcement sends it to the phones that said yes. Someone who taps it lands on the session it's about, or on the announcements. Editing an announcement doesn't send it again, and neither does publishing it a second time.

They go through [Expo's push service](https://docs.expo.dev/push-notifications/overview/), so you need an Expo account, a Firebase project for Android, and a paid Apple Developer account for iOS. Deploy the website and seed the content first: the seed publishes announcements too.

1. **Connect the app to Expo.** `pnpm dlx eas-cli init` creates a project there and writes its ID in [`app.json`](app.json), and `pnpm dlx eas-cli build:configure` makes the `eas.json` that the next step needs, even if you build the app yourself.
2. **Give Expo the credentials to send with.** For Android, follow [Expo's guide to FCM](https://docs.expo.dev/push-notifications/fcm-credentials/): it ends with a `google-services.json` in this folder, named in `app.json` as `android.googleServicesFile`, and a service account key uploaded to Expo. That key is a secret: [`.gitignore`](.gitignore) leaves out the name Firebase gives it. For iOS, set `enableRemoteNotifications` to `true` in `app.json`, and make a push key with `pnpm dlx eas-cli credentials`.
3. **Give the Worker somewhere to keep the phones.** Uncomment the two lines for `PUSH` in [`wrangler.jsonc`](wrangler.jsonc), then build and deploy again.
4. **Have Nohead call the Worker.** In the web app, under **Webhooks**, create one for `https://example.com/api/push/announcements`, with your own address, and only the `record.published` event. Then save its signing secret:

   ```bash
   pnpm wrangler secret put NOHEAD_WEBHOOK_SECRET
   ```

   **Send test event** should now show a 200.

5. **Build the app again** ([above](#building-the-app)) and open it on a phone: for an iPhone, add `--device` to the command. Expo Go can't receive push notifications, and neither can an Android emulator without Google Play.

[`push.ts`](push.ts) is the server's half and [`src/mobile/push.tsx`](src/mobile/push.tsx) the app's. The phones' addresses are kept in a [Durable Object](https://developers.cloudflare.com/durable-objects/), a small database beside the Worker that's part of Cloudflare's free plan, and an address goes when Expo says its app is gone. If Expo can't be reached, Nohead calls again within the hour, and only the phones that missed it are sent the announcement. The webhook's deliveries in Nohead say how many phones it went to. What Expo couldn't deliver, such as for a wrong credential, is in the Worker's log about 15 minutes later.

To turn push notifications off again, delete the webhook in Nohead and run `pnpm wrangler secret delete NOHEAD_WEBHOOK_SECRET`.

Anyone who knows a phone's address could send to it through Expo, so Expo suggests turning on [enhanced security](https://docs.expo.dev/push-notifications/sending-notifications/#additional-security). If you do, save the access token as `EXPO_ACCESS_TOKEN`, with `pnpm wrangler secret put`.

## Credits

The typeface is [Anek Latin](https://fonts.google.com/specimen/Anek+Latin) by Ek Type, under the [SIL Open Font License](public/fonts/OFL.txt); the app uses [three cuts of it](assets/fonts/README.md). The sessions' pictures and the maps are historical and free to use, and the speakers' portraits are AI-generated, from [UI Faces](https://uifaces.co): they are not real people. [`seed/images/README.md`](seed/images/README.md) lists them all.

## License

[MIT](LICENSE).
