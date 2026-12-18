<p align="center"><img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1400&auto=format&fit=crop" width="100%" alt="clientflow hero" /></p>

<p align="center"><a href="https://clientflow-six-gilt.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel" alt="Live demo" /></a> <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" alt="Next.js" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></p>

# ClientFlow — Agency & Client Management SaaS

**Live demo:** https://clientflow-six-gilt.vercel.app  
**Demo login:** `demo@clientflow.app` / `demo1234` (prefilled on the login page; demo data only)

Project 1 of Ammar's 5 Full-Stack Web Developer projects. ClientFlow is an
original product for small agencies and studios: client pipeline (CRM),
projects and tasks, invoices, team roles and an owner dashboard. The front
page is written as one studio's Thursday-morning brief (dateline, ledger,
a client's story, the week as a timetable, a rate card) rather than the
usual hero-and-feature-grid.

**Stack:** TypeScript · React · Next.js 15 (App Router) · Node.js API routes ·
PostgreSQL schema (Neon/Supabase free tier) · optional Python FastAPI service.
**Cost:** $0. No paid APIs, no auth/billing keys required to run or demo.

## Demo account

- Email: `demo@clientflow.app`
- Password: `demo1234`

The demo opens **Copperline Studio**, a fictional six-person agency in
Leeds, seeded with 10 clients, 8 projects, 12 tasks, 10 invoices and
6 team members (December 2026). Every name and figure is unique to this
project and deliberately irregular.

Everywhere in the workspace: **Cmd/Ctrl+K** searches clients, projects,
invoices, tasks and people with keyboard navigation; the bell panel lists
real overdue invoices, near deadlines and open proposals; destructive
actions offer **Undo** in the toast; all state persists in localStorage.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check: `npm run build && npm run start`

## What's inside

| Route | What it does |
|---|---|
| `/` | Morning-brief landing: dateline hero, invoice ledger, client story, week timetable, rate card |
| `/login` | Demo sign-in (seeded account shown on the page) |
| `/dashboard` | KPIs, week-at-a-glance strip, revenue chart with 3/6/12-month range + hover tooltips, pipeline by stage, chase list with mark-paid/snooze + undo, studio notebook activity |
| `/clients` | Search, stage filters, sorting, CSV export, drag-and-drop pipeline with tags/last-touch/handwritten notes, detail drawer, validated add form, remove + undo |
| `/projects` | Status filter, project cards with next step + progress controls, drag-and-drop task board, validated add forms, remove project/task + undo |
| `/invoices` | Totals, status filters, sorting, CSV export, print/PDF invoice document, validated create form, status change + undo, delete + undo |
| `/team` | Members with workload, inline role change + undo, remove + undo, validated invite form, role explainer |
| `/settings` | Workspace name, currency (applies app-wide), invoice prefix, terms; working toggles for compact density, overdue reminders, handwritten notes; demo reset |
| `/api/health` | Node.js health/mode endpoint |
| `/api/analytics` | Node.js analytics aggregate (same shape as FastAPI) |
| `/api/invoices?status=overdue` | Node.js invoice list with optional status filter |

Design: mobile-first, solid deep-pine/warm-paper palette, serif display type,
bottom navigation on phones, horizontal Kanban scroll, accessible focus
states and contrast. No gradients, no glassmorphism.

## Demo mode vs production database mode (honest scope)

- **Demo mode (default, what the free live deploy runs):** seeded data in
  `src/lib/seed.ts`; all create/edit/move actions persist to the browser's
  localStorage. Sign-in checks the seeded demo account. Nothing leaves the
  browser and no keys or accounts are needed. This is why the public demo
  link works immediately on a free plan.
- **Production mode (ready to wire):** `db/schema.sql` + `db/seed.sql`
  define the full PostgreSQL model (workspaces, members, clients, projects,
  tasks, invoices, activity, with constraints and indexes) for a free
  Neon or Supabase database. `src/db/schema.ts` mirrors it in
  Drizzle-style TypeScript. Set `DATABASE_URL` (see `.env.example`) and
  point the API routes/store at PostgreSQL; the UI and data shapes do not
  change. Real auth (e.g. Better Auth/Auth.js) and Stripe Checkout would
  replace the demo sign-in and demo "mark paid" step at that point —
  neither is required for the free portfolio demo, and no paid service
  is used anywhere in this build.

## Python FastAPI service (optional)

`services/api/` mirrors the invoice/analytics API in Python (FastAPI +
Pydantic), following the FastAPI + Next.js + PostgreSQL architecture of the
Polar source project. The live demo does not depend on it.

```bash
cd services/api
pip install -r requirements.txt
uvicorn main:app --reload --port 8000   # docs at http://127.0.0.1:8000/docs
```

Endpoints: `GET /health`, `GET /analytics/summary`, `GET /invoices?status=`,
`POST /invoices`.

## Free deploy (exact steps, $0)

### Option A — Vercel (recommended)
1. Push this folder to a GitHub repository (free).
2. Go to vercel.com → **Add New → Project** → import the repository.
3. Framework preset: **Next.js** (auto-detected). Root directory: this
   folder if the repo contains more than the app. No environment variables
   are needed for demo mode.
4. Click **Deploy**. You get a free `*.vercel.app` live link.
5. Optional production DB: create a free database at neon.tech or
   supabase.com, run `db/schema.sql` then `db/seed.sql` in its SQL editor,
   and add `DATABASE_URL` in Vercel → Settings → Environment Variables.

### Option B — Netlify
1. Push this folder to GitHub.
2. app.netlify.com → **Add new site → Import an existing project**.
3. Build command `npm run build`; Netlify's Next.js runtime handles the
   rest automatically. No env vars needed for demo mode.
4. Deploy → free `*.netlify.app` link. Add `DATABASE_URL` the same way if
   using Neon/Supabase.

## Research & attribution

ClientFlow is original code written for this project. It was informed by
studying the architecture and product patterns of these open-source
projects (no code copied wholesale; licenses respected):

1. **mickasmt/next-saas-stripe-starter** (MIT) — Next.js 16, Better Auth,
   Drizzle, Neon PostgreSQL SaaS structure.
   https://github.com/mickasmt/next-saas-stripe-starter
2. **nextjs/saas-starter** (MIT) — official Next.js team SaaS starter:
   Postgres + Drizzle, team roles, activity log.
   https://github.com/nextjs/saas-starter
3. **ixartz/SaaS-Boilerplate** (MIT) — multi-tenancy, roles & permissions,
   i18n patterns.
   https://github.com/ixartz/SaaS-Boilerplate
4. **marmelab/atomic-crm** (MIT) — CRM product idea: contacts, deals
   pipeline Kanban, notes/tasks on Supabase PostgreSQL.
   https://github.com/marmelab/atomic-crm
5. **polarsource/polar** (Apache-2.0) — FastAPI + Next.js + PostgreSQL
   billing architecture behind the invoices module and Python service.
   https://github.com/polarsource/polar

Full shortlist with stars and selection reasoning: `../SHORTLIST.md`.

## Project layout

```
clientflow/
  src/app/          Landing, login, dashboard, clients, projects,
                    invoices, team, settings, Node.js API routes
  src/components/   AppShell (sidebar + mobile bottom nav), badges
  src/lib/          Types, seeded demo data, localStorage store
  src/db/schema.ts  Drizzle-style schema mirror
  db/               PostgreSQL schema.sql + seed.sql (free Neon/Supabase)
  services/api/     Optional Python FastAPI mirror service
```

## Architecture

- Next.js 15 (App Router) + TypeScript + React 19, hand-written CSS design system (no UI kit).
- Seeded demo state in the browser (`localStorage`) so the live demo runs with zero keys and zero cost; numbers on screen are computed from that data.
- Node.js API routes under the app's `api/` folder mirror the domain for health/stats/data checks.
- `db/schema.sql` (+ seed where present) is the PostgreSQL schema for a production deployment on a free tier such as Neon or Supabase.
- `services/api/` — optional Python FastAPI service (see below); the web demo does not depend on it.

## Attribution

Pattern inspiration: mickasmt/next-saas-stripe-starter and nextjs/saas-starter (both MIT). Original code; no source copied.

## License

MIT © 2026 Muhammad Ammar Amjad. See [LICENSE](LICENSE).

Pattern inspiration: mickasmt/next-saas-stripe-starter and nextjs/saas-starter (both MIT). Original code; no source copied.
