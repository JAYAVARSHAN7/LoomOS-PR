# Nesavu

**Voice-first decision copilot for Indian handloom weavers.**

Nesavu helps weavers decide *what to weave, when to start, and when money arrives* — a daily decision-and-trust layer, not another marketplace. Built as a mobile-first Next.js prototype with a weaver app, buyer portal, and cooperative tools.

**Live demo:** [https://loom-os.vercel.app](https://loom-os.vercel.app)

---

## What it does

| Surface | Route | Purpose |
|---------|-------|---------|
| **Weaver app** | `/` | Home advice, production plan, money/wallet, voice navigation |
| **Buyer portal** | `/buyer` | Requirements, cluster match, weaver maps |
| **Co-op / admin** | `/coop`, `/admin` | Cluster dashboard, ledger, trends |
| **About** | `/about` | Positioning + real vs simulated (for demos/judges) |

Core flows:

- **Decision copilot** — demand score, “Why?” reasons, festival-aware planning
- **Voice UI** — Web Speech API for hands-busy loom-side use (Chrome)
- **Official Cluster Match** — buyer matching grounded in DC (Handlooms) Weavers Database campaign data
- **Trust layer** — payment state machine, wallet, shareable verified transaction records (simulated money)
- **PWA shell** — service worker caches app shell + last successful API JSON

> **Positioning:** Nesavu is *not* an ONDC or GeM integration. It sits conceptually above ONDC-connected channels (e.g. Indiahandmade) as a decision-and-trust layer. See [`/about`](https://loom-os.vercel.app/about).

---

## Stack

- **Next.js 16** · React 19 · Tailwind CSS 4
- **Prisma 7** · **PostgreSQL** (Neon) for identity & sessions
- JSON demo store (`data/nesavu-store.json`) for demand, payments, wallet
- Leaflet maps · browser Web Speech API · PWA service worker

---

## Quick start

```bash
cp .env.example .env
# Set DATABASE_URL to a PostgreSQL URL (Neon / Prisma Postgres / Vercel Postgres)
# Set SESSION_SECRET to a long random string

npm install
npx prisma db push
npm run db:seed
npm run dev:local
```

Open [http://localhost:3000](http://localhost:3000).

> `npm run dev` binds `0.0.0.0:3001` for LAN testing. Use `npm run dev:local` for localhost on port 3000.

### Pitch login (no OTP)

- **Weaver:** tap a demo weaver or enter phone → Continue  
- **Buyer:** enter demo phone → Continue  
- Details & seed phones: [AUTH.md](./AUTH.md)

---

## Deploy (Vercel)

SQLite does **not** work on Vercel. Set env vars, then redeploy:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string (prefer Neon pooler host) |
| `SESSION_SECRET` | Long random string for session cookies |

Then against that same database once:

```bash
npx prisma db push
npm run db:seed
```

See [AUTH.md](./AUTH.md) for auth, seed phones, and API routes.

---

## Project docs

| Doc | Contents |
|-----|----------|
| [AUTH.md](./AUTH.md) | Phone login, sessions, seed users, API |
| [BLUEPRINT.md](./BLUEPRINT.md) | Staged build prompts for coding agents |
| [RULESBOOK.MD](./RULESBOOK.MD) | Grounding & anti-hallucination rules |
| `/about` | Real vs simulated honesty table |

Agent skill packs live under `.agents/skills`, `.claude/skills`, and `.windsurf/skills` for Prisma / Next-aware workflows.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev:local` | Next.js on localhost:3000 |
| `npm run dev` | Next.js on 0.0.0.0:3001 (LAN) |
| `npm run build` | `prisma generate` + production build |
| `npm run db:push` | Push Prisma schema |
| `npm run db:seed` | Seed demo weavers / buyers |
| `npm run db:studio` | Prisma Studio |
| `npm run gov:ingest` | Ingest gov weavers DB PDFs into hub seed |

---

## License

Private prototype — all rights reserved unless otherwise noted.
