# MetroPath NYC

A commute planner for NYC students that finds public transit routes between two locations and shows them step by step.

> **Status: in progress.** The UI and API route are built. The route currently comes from sample data while transit data integration is being added.

## Current Features

- Enter a starting location and a destination
- Input validation with an error message when a field is empty
- Fetches a route from a Next.js API route (`/api/routes`)
- Route card showing total trip time and each leg (walk, subway line, bus line) with its duration

## Planned

- Real NYC transit data for live route results
- Saving favorite routes

## Built With

- Next.js (App Router, API routes)
- React
- TypeScript
- Tailwind CSS

## Run Locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).
