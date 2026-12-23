# Northlight Santa Tracker

A Christmas app for phones, tablets and desktops: a 3D globe that follows Santa's sleigh through 214 real cities, a live journey dashboard, a 3D workshop and reindeer barn, traditions from 39 places, an advent calendar, a tree to decorate, and a card and photo studio. It installs as an app and works offline.

## Is it real?

**No, and the app says so on screen.** No public body publishes a documented live Santa API, so Northlight runs a simulated journey and labels it "Simulated journey" (or "Preview flight, simulated").

| Real | Story |
| --- | --- |
| Cities, coordinates, borders, time zones, distances, daylight, current weather | Santa's position, schedule, present counts, workshop output, reindeer and sleigh readings |

The simulation runs on the actual clock. Take-off is 09:00 UTC on 24 December, and every stop is reached between 21:30 and 00:30 local time. For the rest of the year you can preview any moment of the night.

### Using a real tracking feed

Paste an `https` address into Settings, or set `VITE_SANTA_FEED_URL` at build time. The feed is read every 30 seconds and must allow cross-origin requests:

```json
{ "source": "Name shown on screen", "updatedAt": "2026-12-24T20:10:00Z", "lat": 30.04, "lon": 31.24,
  "heading": 12, "presents": 1340000000, "from": "Khartoum", "to": "Cairo", "eta": "2026-12-24T20:15:00Z" }
```

The first four fields are required. A frame that is malformed, out of range or more than 10 minutes old is refused, and the app returns to the simulation.

## Run it

```sh
npm install
npm run dev        # development server
npm run build      # production build in dist/, any static host will do
npm run preview    # serve the build; offline mode needs this or a real host
npm test           # journey, time zone and validation tests
npm run test:e2e   # browser tests; needs Playwright with Chromium installed
```

Add `?now=2026-12-24T20:10:00Z` to the address to open the app at another moment, for example `/?now=2026-12-24T20:10:00Z#track`.

`node tests/e2e.cjs map tree` runs single groups. `V=1` lists every check and `JOBS=2` limits how many browsers run at once.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/lib/journey.ts` | The schedule and the snapshot of where Santa is at any instant |
| `src/lib/feed.ts` | Validation for external tracking feeds |
| `src/state/` | Saved preferences and the live or preview clock |
| `src/three/` | Globe, sleigh team, workshop and barn |
| `src/scene/` | Aurora shader, painted landscapes, snow and fly-bys |
| `src/audio/engine.ts` | All sound, synthesised in the browser |
| `scripts/` | One-off tools that produced the route, models, sprites and city lights |

## Privacy

There are no accounts, analytics or cookies. Preferences stay in the browser, photos never leave the device, and a shared card is stored in its own link. The only outside request is weather for the city on screen, sent to Open-Meteo.

Credits are in [CREDITS.md](CREDITS.md).
