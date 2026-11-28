# Security model

## Authentication

- Passwords hashed with **bcrypt** (cost 11). Plaintext is never stored or logged.
- Sessions are 32-byte random tokens; only a SHA-256 hash is stored in the `Session` table. The cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production, and expires after 7 days.
- Login is throttled per IP+email (8 attempts per 15 minutes) in process memory. On a multi-instance deployment, move this to the database or Redis.
- Password reset and email verification use single-use, time-limited tokens (2 hours / 24 hours) stored as hashes.
- Changing a password invalidates every other session.

## Authorization

- Roles: `USER`, `PREMIUM`, `ADMIN`, plus company membership roles (`OWNER`, `RECRUITER`, `MANAGER`).
- Server components call `requireUser`, `requireEmployer` or `requireAdmin`; server actions re-check the caller and the ownership of every record they touch.
- Every query that returns candidate or employer data is scoped by `userId` or company membership. File downloads check the uploader, an administrator, or an employer with an application from that candidate.

## Payments

- The only enabled method is manual bank transfer verified by an administrator.
- **No card numbers, CVV codes or banking passwords are collected anywhere.** There are no card fields in the schema.
- A payment is never marked successful without an administrator action (manual) or a verified gateway signature (adapter).

## Uploads

- Allowed types: PDF, DOC, DOCX, TXT, PNG, JPG. Size limit `MAX_UPLOAD_MB` (default 10 MB).
- Files are stored with random names, served only through an authenticated route, and never executed.

## Input handling

- Every mutation validates input with Zod and length-limits free text.
- Route handlers check the `Origin` header against the host (CSRF defence) in addition to `SameSite` cookies.
- The AI output renderer escapes HTML before applying a small Markdown subset, so model output cannot inject script.

## Audit and privacy

- Logins, registrations, profile changes, CV changes, applications, payments and admin actions are written to `AuditLog`.
- Notifications and email attempts are recorded. Candidates see only their own data; employers see only applications to their own jobs.

## Known limitations (honest list)

1. **Email verification is skipped when SMTP is not configured.** Registration marks the address verified so the app remains usable offline. Configure SMTP before opening registration publicly.
2. **Login throttling is in memory.** It resets on restart and does not span instances.
3. **No 2FA.** Not implemented; add TOTP before handling sensitive employer accounts at scale.
4. **AI output is not verified.** The UI says so. Never treat generated text as fact.
5. **Sample data is not real.** Companies, jobs and applications marked "sample" are demo content.
6. **SQLite is single-node.** Use PostgreSQL for concurrent production traffic.
