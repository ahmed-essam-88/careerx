# CAREERX

An AI-powered career platform: candidate profiles, a CV builder, a job marketplace, employer hiring tools, skills assessments and an admin console. Built with free and open-source software only.

![status](https://img.shields.io/badge/status-active-2442d8)

## What is included

| Area | Features |
| --- | --- |
| Accounts | Registration, login, logout, optional email verification, password reset, session management, profile management, roles (user / premium / administrator) |
| Candidate | Profile with education, experience, projects, certificates, languages, interests and links; profile strength meter |
| CV builder | Three templates, live A4 preview, accent colour, profile-to-CV sync, multiple saved versions, duplicate, default CV, PDF export via the browser print engine |
| AI assistant | Eight tools: CV feedback, job-description analysis, skills gap, interview prep, bio writing, career paths, learning plan, cover letter. Runs on a local model (Ollama or any OpenAI-compatible server). Refuses to invent facts and shows a clear "AI unavailable" state instead of faking output |
| Jobs | Search and filters (keywords, location, category, level, type, remote), job detail, save, apply with a CV and cover letter, upload a document, report a listing |
| Applications | Pipeline stages, event timeline, interviews, two-way messages with the employer, withdraw |
| Skills and learning | 30-skill catalogue, three assessments with certificates and public verification codes, 28 free learning resources, portfolio projects |
| Employer | Company profile and verification, job publishing and closing, applicant pipeline, interviews, messages, recruitment analytics |
| Admin | Users, roles and suspension, company verification, job moderation, payment verification and refunds, reports, plans and settings, AI provider status, audit log, email log |
| Payments | Provider-independent: manual bank transfer with administrator verification, invoices, refunds, revenue report. No card data is ever collected or stored |

Demo companies, jobs and applications are labelled **sample** in the UI. Nothing pretends to be a real vacancy.

## Stack

- **Next.js 15** (App Router, React 19, TypeScript, Server Actions and route handlers as the Node.js backend)
- **Tailwind CSS 3** with Lucide icons and Recharts
- **Prisma 6** with SQLite by default and a one-line switch to PostgreSQL
- **Self-hosted auth**: bcrypt password hashing, HTTP-only session cookies, login throttling
- **AI**: Ollama or any OpenAI-compatible local server
- **Storage**: local disk by default, database storage for serverless deployments

## Quick start

```bash
npm install
cp .env.example .env
npm run setup      # prisma generate + db push + seed
npm run dev        # http://localhost:3000
```

Seed accounts (change these before any public deployment):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@careerx.local` | `CareerX-Admin-2026` |
| Candidate | `demo@careerx.local` | `Demo-Candidate-2026` |
| Employer | `employer@careerx.local` | `Demo-Employer-2026` |

## Documentation

- [LOCAL_SETUP.md](./LOCAL_SETUP.md) - run everything offline, including a local AI model and PostgreSQL
- [FREE_SERVICES.md](./FREE_SERVICES.md) - every external dependency, its licence, limits and free replacement
- [DEPLOYMENT.md](./DEPLOYMENT.md) - production deployment, backups, restore, hardening
- [SECURITY.md](./SECURITY.md) - auth model, RBAC, upload handling and known limitations
- [PROGRESS.md](./PROGRESS.md) - build status and remaining work

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Prisma generate + production build |
| `npm start` | Production server |
| `npm run setup` | Generate client, create schema, seed sample data |
| `npm run db:push` | Apply schema changes |
| `npm run db:seed` | Seed plans, skills, assessments, resources, sample companies and jobs |
| `npm test` | Unit tests (Vitest) |

## Owner control

Revenue, payment details and platform settings live in the database and are edited by an administrator in **Admin → Settings**. No third party receives customer payments except the payment processor's disclosed fee. The full source, schema, migrations, configuration and deployment steps are in this repository.

## Licence

MIT for the application code. Sample data and third-party resources keep their own terms (see FREE_SERVICES.md).

For a serverless host such as Vercel (no persistent disk), use the Postgres schema and the `vercel-build` script: see DEPLOYMENT.md.
