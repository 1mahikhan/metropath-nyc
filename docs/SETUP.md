# Local setup

## 1. Tools

- Node 24 (`node --version`), VS Code with the recommended extensions (VS Code offers them when you open the folder).
- No Docker needed: Postgres and Redis are hosted.

## 2. Install

```bash
npm install          # also runs `prisma generate`
cp .env.example .env # then fill in the values below
```

## 3. Accounts to create (free tiers)

| Service | What to copy into `.env` |
|---|---|
| [Neon](https://neon.tech) Postgres | `DATABASE_URL` (Dashboard > Connect) |
| [Upstash](https://upstash.com) Redis | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| none | `BETTER_AUTH_SECRET`: run the command in `.env.example` |

Then create the tables:

```bash
npm run db:migrate
```

## 4. Subway data

The MTA static schedule lives in `data/raw/` (git-ignored). To rebuild it:

1. Download `https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip` into `data/raw/`.
2. Unzip it into `data/raw/gtfs/`.
3. `npm run build:data` writes `data/subway.json` (committed).

## 5. Everyday commands

| Command | Does |
|---|---|
| `npm run dev` | App at http://localhost:3000 |
| `npm test` / `npm run test:watch` | Vitest, once or on every save |
| `npm run lint` | ESLint |
| `npm run db:studio` | Browse the database in the browser |

VS Code: **Run and Debug** has "Next.js: debug server-side", "Next.js: debug full stack", and "Build subway graph", so you can set breakpoints in any of them.

## Folder map

| Path | Holds |
|---|---|
| `app/` | Pages and API routes (`app/api/...`) |
| `components/` | React components |
| `lib/` | Server logic: routing, MTA feeds, `db.ts`, `redis.ts`, `auth.ts` |
| `lib/generated/prisma` | Generated Prisma client (git-ignored) |
| `prisma/` | `schema.prisma` and migrations |
| `scripts/` | One-off build scripts |
| `data/` | `subway.json` graph; `raw/` is the ignored MTA download |
