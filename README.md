# Conference starter

A conference's website and its attendees' app, in one [Expo](https://expo.dev) project on [Nohead](https://nohead.io). Editors change the programme once, and the website and every phone show the correction.

> In progress: so far this holds the content model and the demo conference. The website and the app come next.

## The content model

[`nohead.schema.yaml`](nohead.schema.yaml) has five collections, which is what a project on the Free plan holds:

| Collection | What it's for |
|---|---|
| `sessions` | The programme: talks, workshops, walks, meals and breaks, each with its times, room and speakers |
| `speakers` | Everyone who speaks, with a photo and a short bio |
| `rooms` | Where things happen, and how to find it. Their order is the order of the programme's columns |
| `announcements` | News for attendees. Publishing one sends it to their phones |
| `questions` | Sent from the app. They wait unpublished until somebody reads them, and publishing one shows it with its session |

`pnpm nohead schema types` writes a TypeScript interface for each collection from the file, to [`nohead-types.d.ts`](nohead-types.d.ts), which types the seed's files ([Typed record data](https://docs.nohead.io/sdks/typescript#typed-record-data)). Run it after changing the model.

Times are kept in the conference's own time zone. To hold yours somewhere else, change `Europe/Lisbon` in the schema's three date fields and in [`scripts/dates.ts`](scripts/dates.ts).

## The demo conference

**Small Corrections** is an invented two-day conference in Porto about maps in use, and the people who keep them right. [`seed/README.md`](seed/README.md) has the facts it's built on, and [`seed/images/README.md`](seed/images/README.md) says where the pictures come from.

To load it, [create a project](https://docs.nohead.io) and an API key that can read and write the schema, records and assets. Then:

```bash
pnpm install
export NOHEAD_API_KEY=...
pnpm nohead schema push --yes
pnpm seed
```

Running `pnpm seed` again creates only what's missing. Once the conference's dates have passed, `pnpm seed:dates` moves it forward by 18 weeks. It changes nothing before then, so it can run on a schedule.

## Licence

The code is under the [MIT licence](LICENSE). The session pictures are free to use. The speakers' portraits are AI-generated, from [UI Faces](https://uifaces.co): they are not real people. [`seed/images/README.md`](seed/images/README.md) lists them all.
