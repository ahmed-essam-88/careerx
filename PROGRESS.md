# Build status

_Last updated: 2026-11-28 (build session 1)_

## Done

- Project scaffold: Next.js 15, TypeScript, Tailwind, Prisma (SQLite default, PostgreSQL-ready schema), lint-free typecheck, production build passes.
- Database: 22 models covering users, sessions, profiles, CVs, companies, jobs, applications, interviews, messages, skills, assessments, certificates, portfolio, plans, orders, payments, settings, audit log, AI runs, email log, reports, uploads.
- Auth: register, login, logout, throttling, optional email verification, password reset, change password, RBAC helpers.
- Candidate: dashboard, profile editor, CV builder with three templates and print/PDF, AI assistant with eight tools and honest availability state, job search and filters, job detail with apply flow and uploads, saved jobs, applications with timeline and messages, notifications, skills and assessments with certificates, portfolio projects, billing with manual transfer checkout and invoices.
- Seed: plans, 30 skills, 3 assessments, 28 free learning resources, 5 sample companies, 12 sample jobs, demo candidate and employer, admin from env.
- Docs: README, LOCAL_SETUP, FREE_SERVICES, DEPLOYMENT, SECURITY.

## Remaining

1. **Employer area** - `/employer` currently has no pages: onboarding (create company), company profile, job list/new/edit/close, applicant pipeline with stage changes, interview scheduling, messages, recruitment analytics.
2. **Admin console** - `/admin` pages: overview, users (role/suspend), companies (verify), jobs (moderate), payments (verify/refund + revenue report), reports, settings (owner payment details), audit log, email log, AI status.
3. **Public certificate verification page** - `/verify/[code]` (linked from skills).
4. **Icon** - generate the CAREERX app icon and favicon, add to `public/`.
5. **Tests** - Vitest unit tests for plan limits, assessment scoring, RBAC helpers, CV normalisation, Markdown escaping.
6. **GitHub** - create public repo `careerx` under `ahmed-essam-88`, push, verify the tree renders.
7. **Vercel demo** - deploy on Hobby with a free Postgres (Neon) and `STORAGE_DRIVER=db`, set `ADMIN_EMAILS` to the owner's email, verify login + one AI-unavailable state live.
8. **Free AI route on the demo** - document that a local model cannot run on Vercel; the live demo will show the honest "no model" state unless a free hosted endpoint is added.

## Known gaps to verify before delivery

- Employer and admin routes are referenced in navigation but not built yet (they will 404 until step 1-2 are done).
- `/verify/[code]` route missing.
- No tests yet.
