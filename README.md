# jcnco.eu

JC&Co. website: web and mobile development for small businesses.
Next.js 16 + Tailwind, Postgres (Drizzle), Italian at `/` and English at `/en`.

Rebuild plan and status: [docs/plan.md](docs/plan.md).

## Local setup

Requires Node 24 and Docker.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:up                # start local Postgres (container "jcnco-db")
npm run db:migrate           # create tables
npm run db:seed              # create the settings row
npm run dev                  # http://localhost:3000
```

## Scripts

| Script | What it does |
|---|---|
| `db:up` / `db:down` | Start / stop the local Postgres container |
| `db:generate` | Create a migration after changing `src/server/db/schema.ts` |
| `db:migrate` | Apply migrations to `DATABASE_URL` |
| `db:seed` | Create the settings row if missing (safe to rerun) |
| `typecheck` | TypeScript check |
