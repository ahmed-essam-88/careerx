# Running CAREERX locally with zero paid services

Everything below works offline except the one-time `npm install` and, if you want AI, a one-time model download.

## 1. Requirements

- Node.js 20 or newer (tested on Node 22)
- npm 10 or newer
- Optional: PostgreSQL 14+ if you prefer it over SQLite
- Optional: Ollama for the AI assistant

## 2. Install and run

```bash
git clone <your-repo-url> careerx
cd careerx
npm install
cp .env.example .env
npm run setup
npm run dev
```

Open http://localhost:3000.

`npm run setup` runs `prisma generate`, creates the SQLite file at `prisma/dev.db` and seeds:

- the two plans (Starter, Premium)
- 30 skills, 3 assessments, 28 free learning resources
- 5 sample companies and 12 sample jobs, clearly labelled as sample data
- the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- two demo accounts (candidate and employer)

## 3. Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `APP_URL` | `http://localhost:3000` | Used in email links |
| `SESSION_SECRET` | dev value | Change for production. Sessions are random tokens hashed in the database, so this is only used for signing helpers |
| `DATABASE_URL` | `file:./dev.db` | SQLite path, or a PostgreSQL URL |
| `ADMIN_EMAIL` | `admin@careerx.local` | Seeded administrator |
| `ADMIN_PASSWORD` | dev default | Required in production; the seed refuses to create an admin without it |
| `ADMIN_EMAILS` | empty | Comma-separated emails that are granted the administrator role automatically when they register |
| `AI_PROVIDER` | `ollama` | `ollama`, `openai-compatible` or `disabled` |
| `AI_BASE_URL` | `http://127.0.0.1:11434` | Ollama or local server URL |
| `AI_MODEL` | `llama3.2` | Any model you have pulled |
| `SMTP_*` | empty | Optional free SMTP (for example a Gmail app password). Without it, verification and reset messages are stored in the admin email log |
| `STORAGE_DRIVER` | `local` | `local` writes to `storage/uploads`, `db` stores bytes in the database (needed on serverless hosts) |

## 4. Local AI (free)

1. Install Ollama from https://ollama.com (free, no account).
2. Pull a model that fits your machine:
   ```bash
   ollama pull llama3.2      # ~2 GB, good on 8 GB RAM
   ollama pull qwen2.5:3b    # smaller alternative
   ```
3. Keep `AI_PROVIDER=ollama` and `AI_BASE_URL=http://127.0.0.1:11434`.
4. Open **Dashboard → AI assistant**. The status card turns green when the model answers.

Using llama.cpp, LM Studio or another local server instead: set `AI_PROVIDER=openai-compatible`, `AI_BASE_URL=http://127.0.0.1:1234` and `AI_MODEL` to the model name.

If no model is reachable, the assistant shows exactly what to install. It never returns fabricated answers.

CPU-only is supported and is the default; a GPU simply makes responses faster.

## 5. PostgreSQL instead of SQLite

SQLite is the default because it needs no server. For PostgreSQL:

1. Create a database: `createdb careerx`
2. Set `DATABASE_URL="postgresql://user:password@localhost:5432/careerx?schema=public"`
3. Change the provider line in `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
4. Run `npx prisma db push` and `npm run db:seed`.

The schema only uses column types supported by both engines, so no other changes are required. For versioned migrations use `npx prisma migrate dev`.

## 6. Email (optional, free)

Create a Gmail app password (free) or use any SMTP provider with a free tier, then set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. Without SMTP:

- registration still works and marks the email verified (documented in SECURITY.md)
- password reset links are written to the admin **Email log** so an administrator can pass them on through a trusted channel

## 7. Everyday commands

```bash
npm run dev            # development
npm run build && npm start
npm run db:seed        # idempotent; safe to re-run
npx prisma studio      # browse the database
npm test               # unit tests
```

## 8. Troubleshooting

- **"No local AI model is reachable"** - start Ollama (`ollama serve`) and pull a model.
- **Login loops** - the cookie is HTTP-only and `secure` in production; over plain HTTP in production it will not stick. Serve over HTTPS.
- **`prisma db push` complains about the provider** - make sure the provider matches your `DATABASE_URL` scheme.
- **Uploads fail on a serverless host** - set `STORAGE_DRIVER=db`.
