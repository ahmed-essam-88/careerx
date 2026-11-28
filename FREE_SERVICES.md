# Free services and dependencies

CAREERX is designed to run with **no subscription and no card on file**. This file lists every external dependency, what it costs, its limits, and what to do if it disappears.

## Runtime dependencies (installed from npm)

| Package | Licence | Cost | Notes |
| --- | --- | --- | --- |
| next | MIT | Free | Application framework |
| react / react-dom | MIT | Free | UI runtime |
| typescript | Apache-2.0 | Free | Types |
| tailwindcss, postcss, autoprefixer | MIT | Free | Styling |
| prisma / @prisma/client | Apache-2.0 | Free | ORM and migrations |
| bcryptjs | MIT | Free | Password hashing (pure JS, no native build) |
| zod | MIT | Free | Input validation |
| lucide-react | ISC | Free | Icons |
| recharts | MIT | Free | Charts |
| nodemailer | MIT | Free | SMTP client (optional) |
| vitest | MIT | Free | Tests |
| tsx | MIT | Free | Runs TypeScript scripts |

All are permissively licensed for commercial use. No paid UI kit, no paid analytics, no paid auth provider.

## External services

| Service | Used for | Cost | Card required | Limits | If it stops being free |
| --- | --- | --- | --- | --- | --- |
| **Ollama** (ollama.com) | Local AI models | Free, open source | No | Limited by your hardware | Swap to llama.cpp or any OpenAI-compatible local server; set `AI_PROVIDER=openai-compatible` |
| **SQLite** | Default database | Free | No | Single-node writes | Switch `provider` to PostgreSQL; schema is compatible |
| **PostgreSQL** | Optional production database | Free (self-hosted) | No | Your disk | Any managed Postgres free tier, or keep SQLite |
| **GitHub** | Source hosting, CI | Free for public repos | No | Repo and Actions minutes | Any git host; the app does not call GitHub at runtime |
| **Vercel Hobby** | Optional demo deployment | Free | No | **Non-commercial use only**, serverless functions, no persistent disk, 100 GB bandwidth | Self-host on any VPS or your own machine. A commercial deployment of this app on Vercel requires a paid plan, or host elsewhere |
| **Neon / any managed Postgres free tier** | Optional hosted database for the demo | Free tier | No card on most free tiers | Storage and compute caps, may pause when idle | Self-hosted PostgreSQL, or run the app locally |
| **Gmail SMTP app password** | Optional transactional email | Free | No | ~500 recipients/day | Any free SMTP tier, or leave SMTP off (links go to the admin email log) |
| **OpenStreetMap / Leaflet** | Not used by CAREERX (kept in the shared design system for other projects) | Free | No | Tile usage policy | n/a |

CAREERX itself makes **no** outbound calls except to your configured AI server and SMTP server.

## Deliberately not used

Firebase, Firestore, Supabase paid plans, OpenAI/Anthropic/Google AI billing, paid map APIs, paid auth, paid storage, paid analytics, paid UI libraries, prepaid-credit APIs, and any service that requires a card to start a trial.

## Vercel Hobby terms (important)

Vercel's Hobby plan is for **personal, non-commercial** projects. CAREERX contains commercial features (subscription plans, payments). Deploying it publicly on Hobby is acceptable only as a **demo**; a real commercial launch needs either Vercel Pro (paid) or another host. This is recorded here so the constraint is never lost.

## Verifying the claim

```bash
# no paid AI SDKs, no Firebase
grep -RniE "openai|anthropic|firebase|supabase|stripe" src --include=*.ts --include=*.tsx | grep -v "openai-compatible"
# every outbound request in the app
grep -Rn "fetch(" src | grep -v "/api/"
```

The second command should only show the AI client (`src/lib/ai.ts`) and nothing else.
