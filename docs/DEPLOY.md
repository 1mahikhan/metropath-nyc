# Deploying MetroPath NYC

The app runs on three free tiers: **Vercel** (the Next.js app), **Neon** (Postgres for accounts
and saved trips) and **Upstash** (Redis for cached MTA feed snapshots). The MTA feeds need no key.

`npm run build` does not need any of the secrets below. The database and auth clients are only
created when a request needs them, so a missing variable shows up as a clear error at request
time (for example `DATABASE_URL is not set...`) instead of a failed build.

## 1. Push the code to GitHub

Vercel deploys from a GitHub repo, so push this project first.

## 2. Neon (Postgres)

1. Sign in at [neon.tech](https://neon.tech) and create a project. Pick the region **AWS US East
   (N. Virginia)** so it sits next to Vercel's default function region.
2. Open **Dashboard > Connect**. Copy two strings:
   - the **pooled** string (host has `-pooler` in it). The app uses this one.
   - the **direct** string (turn off **Connection pooling**). Migrations use this one.

## 3. Create the tables

On Vercel you don't need to do anything here. Vercel runs the `vercel-build` script instead of
`build`, and it applies any new migrations before building. It uses `DATABASE_URL_UNPOOLED`
(which the Neon integration in Vercel's **Storage** tab adds for you) and falls back to
`DATABASE_URL`. `npm run build` on your laptop still never touches the database.

To create the tables by hand instead, use the **direct** string from step 2.

PowerShell:

```powershell
$env:DATABASE_URL="postgresql://...direct string..."; npm run db:deploy
```

Git Bash / macOS / Linux:

```bash
DATABASE_URL="postgresql://...direct string..." npm run db:deploy
```

Run it again whenever you add a new migration in `prisma/migrations`.

## 4. Upstash (Redis)

1. Sign in at [upstash.com](https://upstash.com) and open **Redis > Create Database**. Pick the
   **us-east-1** region and the free plan.
2. On the database page, find the **REST API** section and copy `UPSTASH_REDIS_REST_URL` and
   `UPSTASH_REDIS_REST_TOKEN`.

Or, in the Vercel project, open **Storage > Create Storage > Upstash for Redis**. Vercel then adds
`KV_REST_API_URL` and `KV_REST_API_TOKEN` itself, and the app reads those when the `UPSTASH_*`
names aren't set.

Redis is optional. Without it, each server instance caches feeds in memory.

## 5. Auth secret

Generate a random secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## 6. Vercel

1. Sign in at [vercel.com](https://vercel.com) with GitHub. Click **Add New... > Project** and
   **Import** this repo. Vercel detects Next.js; leave the build settings as they are
   (`npm install` runs `prisma generate`, then `npm run build`).
2. Under **Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | Neon **pooled** string |
   | `BETTER_AUTH_SECRET` | the secret from step 5 |
   | `UPSTASH_REDIS_REST_URL` | from Upstash |
   | `UPSTASH_REDIS_REST_TOKEN` | from Upstash |

3. Click **Deploy** and wait for it to finish. Copy the production URL Vercel gives you
   (`https://<your-project>.vercel.app`).
4. Go to **Settings > Environment Variables**, add `BETTER_AUTH_URL` set to that URL, then open
   **Deployments**, click the **...** menu on the latest one and choose **Redeploy**. Environment
   variables only apply to deployments made after you add them.

## 7. Check it

1. Open `https://<your-project>.vercel.app/api/health`. A healthy deploy returns:

   ```json
   { "ok": true, "database": "ok", "redis": "ok", "feeds": "ok" }
   ```

   Each value is `ok`, `not configured` (the env var is missing) or `error` (set, but the service
   didn't answer). The endpoint never shows connection strings or error details.
2. Plan a trip, check that live arrivals show up, sign up, save the trip and open it again.
3. Time the arrivals API against the live site and write down your own numbers:

   ```bash
   npm run time:arrivals -- https://<your-project>.vercel.app
   ```

4. Put the live link in the README and on your resume.

## If something is wrong

| You see | Fix |
|---|---|
| `/api/health` says `"database": "not configured"` | `DATABASE_URL` is missing in Vercel. Add it and redeploy. |
| `"database": "error"` | Wrong connection string, or the tables were never created (step 3). |
| `"redis": "error"` | Check the Upstash URL and token for typos. |
| `"feeds": "error"` | The MTA feed is down or slow. Routing still works; try again later. |
| Sign up fails with a 500 | Look in **Deployments > (latest) > Logs**. A missing variable is named in the error, e.g. `BETTER_AUTH_SECRET is not set`. |
