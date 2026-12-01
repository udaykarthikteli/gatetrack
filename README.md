# GATETrack

GATE CSE 2027 prep tracker (Dec 1 2026 – Jan 31 2027). Next.js 14 + Tailwind + Supabase.

## Setup
1. `npm install`
2. Create a project at supabase.com. In **SQL Editor**, run `supabase/migrations/001_init.sql`.
3. `cp .env.example .env.local`, then paste Project URL and anon key (Settings → API). Never use the service-role key.
4. Supabase → Auth → URL Configuration: add `http://localhost:3000` (and your Vercel URL) as Site URL / redirect URLs.
5. `npm run dev` → http://localhost:3000

## GitHub
`git init && git add . && git commit -m "GATETrack" && git branch -M main && git remote add origin <your-repo-url> && git push -u origin main`

## Vercel
Import the repo at vercel.com, add the two env vars, deploy.

## Included
Auth (sign up/login/logout/forgot/reset), dashboard, 62-day preloaded schedule, daily planner with 4 sessions, timers
(persist across refresh), completion tracking, Markdown notes with autosave/search/filter/pin/revised, RLS on all user tables.

## Not yet built
Question bank/PYQs + admin, revision tracker, full analytics/heatmap, task editing/rescheduling, global search, CSV/Markdown export, PWA, theme toggle.
Timer seconds sync to Supabase on pause/reset/complete (not while running). Notes are stored as Markdown text without a rendered preview.
