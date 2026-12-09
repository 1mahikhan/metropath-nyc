# MetroPath NYC

Pick two New York City subway stations and MetroPath finds the fastest route between them, shows
each train to take and where to transfer, and adds the next real train arrivals from the MTA's
live feeds. Sign up to save trips you take often and reopen them in one click.

<!-- Screenshot: add docs/screenshot.png and uncomment the line below -->
<!-- ![MetroPath planning a trip from Van Cortlandt Park to Times Sq](docs/screenshot.png) -->

**Live:** _add the Vercel link here after deploying (see [docs/DEPLOY.md](docs/DEPLOY.md))_

## Demo

### Try it in 1 minute

1. Open the live site. No account needed to plan a trip.
2. Type `Van Cortlandt` in **From** and `Times Sq` in **To**, pick each station and click
   **Find Route**.
3. The route card shows each train, the stops, ride time and expected wait, plus the next real
   trains from the MTA's live feed.
4. Try a trip with a transfer, like Times Sq-42 St to a station on another line, or open a trip
   link directly: `/?from=127&to=120` (Times Sq-42 St to 96 St).
5. Sign up to save a trip and reopen it from your saved trips.

`/api/health` shows whether the database, Redis and MTA feeds are reachable.

### Deploy your own

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F1mahikhan%2Fmetropath-nyc%2Ftree%2Freal-transit-data)

Route planning and live arrivals work with no settings at all. Accounts and saved trips need
`DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`, and the cache uses Upstash if its two
variables are set. [docs/DEPLOY.md](docs/DEPLOY.md) has every step.

## Features

- Station search as you type, for both ends of the trip
- Fastest route with every leg: line, direction, stops, ride time and expected wait
- Live "next trains" for each subway leg from MTA GTFS-Realtime
- Accounts with email and password, saved trips, and trip links you can bookmark (`/?from=127&to=120`)
- Loading, empty and error states, and a layout that works at phone width
- `/api/health` reports whether the database, Redis and MTA feeds are reachable

## Tech stack

| Part | Tools |
|---|---|
| App | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Routing | My own Dijkstra search over a graph built from the MTA static GTFS schedule |
| Live data | MTA GTFS-Realtime feeds (protobuf), decoded with `gtfs-realtime-bindings` |
| Cache | Upstash Redis, with an in-memory fallback |
| Accounts | Better Auth, Prisma, Neon Postgres |
| Tests | Vitest |
| Hosting | Vercel, Neon and Upstash free tiers |

## How it works

### Routing

`npm run build:data` reads the MTA's static subway schedule (GTFS) and writes `data/subway.json`:
every station, every ride between two neighboring stops, and the walking transfers between
stations. A ride's time is the median over all weekday trips, so one slow trip doesn't skew it.
Each line also gets an average daytime headway (time between trains).

The planner (`lib/router/findRoute.ts`) runs Dijkstra's algorithm with a binary min-heap
(`lib/router/minHeap.ts`). Each node is a pair of (station, line you're on), not just a station.
That way boarding a train costs a wait of half the line's headway, and the search can tell
"stay on the 1" apart from "get off and wait for the 2". The steps are then grouped into legs
(`lib/router/legs.ts`) for the route card.

### Live arrivals

Each subway leg asks `/api/arrivals` for its line, boarding station and direction. The server
works out which MTA feed carries that line (`lib/arrivals/feeds.ts`), downloads it, decodes the
protobuf (`lib/arrivals/parseFeed.ts`) and returns the next three trains in minutes.

### Cache

One MTA feed covers several lines, so many legs read the same feed. The parsed feed is cached
for 30 seconds under its URL (`lib/cache.ts`), in Upstash Redis when it's configured and in memory
when it isn't, so most requests skip the download. To see the effect, run the app and time the
arrivals API yourself:

```bash
npm run dev
npm run time:arrivals   # in a second terminal
```

It prints each of ten requests, then the first (usually a cache miss), the median and the slowest.
No number is written here on purpose: measure it on your machine or against the live site.

### Accounts and saved trips

Better Auth handles sign up, log in and sessions; Prisma stores users and saved trips in Postgres.
The saved trips API only reads or deletes the logged-in user's own rows, and someone else's trip
id gets the same 404 as one that doesn't exist. The database and auth clients are created on the
first request that needs them, so `npm run build` works without any secrets.

## Run it locally

Needs Node 24. Full details are in [docs/SETUP.md](docs/SETUP.md).

```bash
npm install                # also runs prisma generate
cp .env.example .env       # fill in DATABASE_URL and BETTER_AUTH_SECRET
npm run db:migrate         # creates the tables
npm run dev                # http://localhost:3000
```

Route planning and live arrivals don't touch the database; accounts and saved trips do.

| Command | Does |
|---|---|
| `npm test` | Unit tests (router, heap, legs, feed parsing, cache, input checks, health) |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run build:data` | Rebuilds `data/subway.json` from the MTA download |
| `npm run time:arrivals` | Times ten requests to the arrivals API |

## Deploying

Step-by-step for Vercel, Neon and Upstash: [docs/DEPLOY.md](docs/DEPLOY.md).

## What I'd improve next

- Use the live feeds in the route itself: plan with real departure times instead of average waits.
- Weekend and late-night schedules, and MTA service alerts on affected legs.
- Buses, using the MTA bus schedule and Bus Time feeds.
- A map of the route drawn from the GTFS line shapes.
- End-to-end tests for sign up, save and reopen a trip.
