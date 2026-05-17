# AtomGoal (Zenith Stride Goals)

AtomGoal is a lightweight performance goal management app that replaces spreadsheets with a structured workflow for creating, submitting, and tracking goals across a fiscal cycle. It includes authentication, role-aware access, and a Supabase-backed data model designed for employee + manager review flows.

## Features

- Email/password auth (Supabase Auth) with profile auto-provisioning on signup
- Goal sheet builder with:
  - Up to 8 goals across predefined thrust areas
  - Unit-of-measure (UOM) types (maximize, minimize, percentage, timeline, zero-tolerance)
  - Weightage validation (min 10% each; total must equal 100%)
  - Draft save + submit for approval (locks enforced at the database policy level)
- Role-aware access patterns (employee / manager / admin) with Row Level Security (RLS)
- Supabase schema for cycles, goals, check-ins, comments, audit logs, and notifications
- Modern UI stack (Radix UI, Tailwind) and TanStack Router navigation

## Tech Stack

- React + TypeScript
- TanStack Start / Router / Query
- Vite
- Tailwind CSS + Radix UI components
- Supabase (Auth + Postgres + RLS)
- Cloudflare Workers runtime (via Wrangler) for SSR hosting
- Bun (lockfile included), but npm also works

## Project Structure (high level)

- `src/routes/*` — Route-level pages (e.g. Goals, Analytics, Settings)
- `src/lib/*` — App utilities (auth context, scoring helpers, error pages)
- `src/integrations/supabase/*` — Supabase client + auth middleware glue
- `supabase/migrations/*` — Database schema + RLS policies + seed data
- `wrangler.jsonc` — Cloudflare Workers entry configuration

## Getting Started (Local)

### 1) Install dependencies

Using Bun:
```bash
bun install
```

Or using npm:
```bash
npm install
```

### 2) Configure environment variables

Create a `.env` file in the project root (do **not** commit it).

Required:
```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

Notes:
- The client reads `VITE_*` variables at build time.
- For SSR/runtime environments, it can also fall back to `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.

### 3) Run the app

```bash
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

## Supabase Setup

This repo includes a complete schema and security model under `supabase/migrations/`:

- Enums: roles, goal status, progress, UOM, cycle phase
- Tables: `profiles`, `user_roles`, `goal_cycles`, `goals`, `checkins`, `comments`, `audit_logs`, `notifications`, `departments`
- Triggers:
  - `handle_new_user()` creates a profile + assigns the default `employee` role on signup
  - `set_updated_at()` maintains `updated_at` timestamps
- RLS policies restrict reads/writes by:
  - owner (employee)
  - manager-of relationship
  - admin role

To use it:
1. Create a Supabase project.
2. Apply the SQL in `supabase/migrations/` (in order) using the Supabase SQL editor or CLI.
3. Copy the project URL + anon key into your `.env`.

## Deployment (Cloudflare Workers)

The app is configured for a Workers SSR entry at `src/server.ts` (see `wrangler.jsonc`).

Typical flow:
1. Build: `npm run build`
2. Deploy with Wrangler (requires Cloudflare account + config)

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run preview` — preview built app locally
- `npm run lint` — run ESLint
- `npm run format` — run Prettier

## Roadmap / Next Steps

- Quarterly check-ins UI + progress engine wiring
- Analytics dashboards (QoQ trends, heatmaps)
- Notification center + manager review flows
- Admin tooling (cycle management, department/role management)

## Security Notes

- Do not commit `.env` (contains keys/URLs).
- Supabase RLS is enabled; keep policies reviewed when extending tables.

## License

Add your chosen license here (MIT/Apache-2.0/etc.).

