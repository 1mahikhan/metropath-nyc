This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Live arrivals

Each subway leg shows the next trains from the MTA GTFS-Realtime feeds (no API key needed).
Feed snapshots are cached for 30 seconds in Upstash Redis when `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN` are set in `.env`, and in memory when they aren't.

To time the arrivals API, start the app with `npm run dev`, then in a second terminal run:

```bash
npm run time:arrivals
```

## Accounts and saved trips

Sign up or log in with an email and password (Better Auth), then press **Save this trip** under a
planned route. Saved trips are listed under the planner; clicking one fills in both stations and
plans the route again. A trip also lives in the URL (`/?from=127&to=120`), so it can be bookmarked.

Accounts and saved trips are stored in Postgres through Prisma. A free [Neon](https://neon.tech)
database works. Set these in `.env` (see `.env.example`):

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon connection string (Dashboard > Connect) |
| `BETTER_AUTH_SECRET` | Any long random string |
| `BETTER_AUTH_URL` | `http://localhost:3000` locally, your site URL when deployed |

Then create the tables once:

```bash
npm run db:migrate
```

The saved trips API only returns or deletes the logged-in user's own rows. Someone else's trip
id gets the same 404 as one that doesn't exist.
