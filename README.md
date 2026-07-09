# BolemiRui

**Bolemi**Rui is a whole-farm management platform for livestock operations — cattle, goats,
sheep, and chickens. It covers animal records, health tracking, breeding & pregnancy,
feed/inventory, farm finances, and reminders, all scoped to your farm and protected by
row-level security.

Built with **Next.js 16** (App Router, Server Actions) and **Supabase** (Postgres, Auth,
Storage), designed to deploy on **Vercel**.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Server Actions)
- **Database / Auth / Storage:** Supabase (Postgres + Row Level Security, email/password auth, photo storage)
- **Styling:** Tailwind CSS v4 with a custom agriculture-inspired color system (pasture green, harvest gold, soil brown)
- **Charts:** Recharts
- **Hosting:** Vercel

## 1. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run the migrations in `supabase/migrations/` **in order**:
   - `0001_init.sql` — core schema (farms, animals, batches, health events, breeding,
     feed/inventory, finances, reminders) and the trigger that provisions a farm +
     default species settings when a user signs up.
   - `0002_rls.sql` — row-level security policies so each farm's data is only visible
     to its own members.
   - `0003_storage.sql` — creates the private `farm-photos` storage bucket used for
     animal photos, with policies scoped by farm.
3. In **Project Settings → API**, copy the **Project URL** and **anon public** / **publishable** key.
4. In **Authentication → URL Configuration**, add your local (`http://localhost:3000/auth/callback`)
   and production (`https://your-app.vercel.app/auth/callback`) callback URLs.

## 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase project values:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

## 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create a farm account from the
sign-up page — this automatically provisions a farm, a profile, and default gestation
settings (cattle 283 days, goats 150 days, sheep 152 days, chicken incubation 21 days)
via the `handle_new_user` database trigger.

## 4. Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Add the same two environment variables (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) in the Vercel project settings.
4. Deploy. Update your Supabase auth redirect URLs to include the production domain.

## Project structure

```
src/
  app/
    (auth)/login, (auth)/sign-up      Public auth pages
    auth/callback, auth/signout       Supabase auth route handlers
    (app)/                            Authenticated app shell (sidebar + topbar)
      dashboard/                      Herd summary, alerts, quick links
      animals/                        List, detail (tabs), add/edit
      health/                         Vaccinations, treatments, vet visits, illness, death
      breeding/                       Breeding events, due dates, births
      feed/                           Feed items, consumption/purchase logs, equipment
      finances/                       Income/expense log, monthly chart, category breakdown
      reminders/                      Upcoming + recurring reminders
      settings/                       Farm details, species gestation settings, batches, CSV export
    api/export/                       CSV export route handlers
  components/                         Reusable UI (logo, sidebar, forms, charts, ui/*)
  lib/
    supabase/                         Browser + server Supabase clients, typed schema, proxy (auth) helper
    actions/                          Server Actions for all writes
    constants.ts, utils.ts, farm.ts
  proxy.ts                            Next.js 16 proxy (formerly "middleware") — refreshes auth session
supabase/migrations/                  SQL schema, RLS policies, storage bucket
```

## Data model notes

- **Multi-tenant by farm:** every table is scoped by `farm_id`; RLS policies restrict
  access to the caller's farm via `profiles.farm_id`. The schema already supports
  multiple members per farm (`profiles.role`) for a future multi-user/roles phase.
- **Species as a variant:** animals share one `animals` table with a `species` column
  rather than per-species tables, matching the "flexible schema" guidance in the
  original spec.
- **Batches:** poultry (and any group-managed animals) can be tracked as a `batches`
  record instead of individual `animals` rows, and health/feed/breeding events can
  target either an animal or a batch.
- **Configurable gestation lengths:** `species_settings` stores gestation/incubation
  days per farm (seeded with sensible defaults on signup) instead of hardcoding them —
  editable from Settings.
- **Health events:** vaccination, treatment, vet visit, illness, and death records
  share one typed `health_events` table for simple global + per-animal queries.

## Known gaps / next steps

- The original brief specifies a mobile-first, **offline-first** React Native app; this
  build follows the explicit request to host on **Vercel with Supabase** instead, so it's
  a server-rendered web app. There's no offline queue/local-first sync — all writes go
  straight to Supabase.
- Multi-user roles (farm owner + workers with permissions) are modeled in the schema
  (`profiles.role`) but the UI for inviting/managing additional farm members isn't built yet.
  This matches the original brief's own "future phase" note for multi-user support.
- PDF export and batch/group health operations (e.g. "vaccinate entire flock in one
  action") are not yet implemented — health events currently support a single batch per
  entry rather than a bulk action across many batches at once.
