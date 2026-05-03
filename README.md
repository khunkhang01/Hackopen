# Personal Nutrition Agent Demo

Mobile-first fullstack prototype for a wellness-only "food as supportive nutrition" assistant.

## Stack

- Next.js App Router + TypeScript, deployable to Vercel
- LangGraph JS workflow for deterministic agent orchestration
- Zod data contracts at API boundaries
- Mock tool adapters for wearable, environment, evidence, restaurant, grocery, delivery, and maps
- Supabase schema/RLS draft in `supabase/schema.sql`

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Safety Position

This demo provides wellness guidance only. It does not diagnose, treat, cure, or replace medical care. The app excludes known food allergies, flags medication/condition cautions, and requires human approval before any simulated external action.

## API Surface

- `POST /api/profile`
- `POST /api/daily-context`
- `POST /api/agent/recommendations`
- `GET /api/recommendations/:runId`
- `POST /api/menu/select`
- `POST /api/action-plan`
- `POST /api/feedback`
- `GET /api/cron/daily-recommendations`

## Production Notes

The current persistence layer is an in-memory demo store. Replace it with Supabase tables from `supabase/schema.sql`, enable RLS, and use authenticated user IDs before handling real health data. Keep mock tool interfaces stable so real APIs can be swapped in without changing the agent graph.
