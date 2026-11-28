# Deployment

## Option A - your own server (recommended for a real launch)

Any Linux VPS or home server works. The app is a single Node process plus a database.

```bash
git clone <repo> /srv/careerx && cd /srv/careerx
npm ci
cp .env.example .env      # set DATABASE_URL, APP_URL, SESSION_SECRET, ADMIN_PASSWORD, ADMIN_EMAILS
npx prisma db push
npm run db:seed
npm run build
npm start                 # listens on 3000
```

Put Nginx or Caddy in front for HTTPS (Caddy obtains free certificates automatically):

```
careerx.example.com {
  reverse_proxy 127.0.0.1:3000
}
```

Run it as a systemd service:

```ini
[Unit]
Description=CAREERX
After=network.target

[Service]
WorkingDirectory=/srv/careerx
EnvironmentFile=/srv/careerx/.env
ExecStart=/usr/bin/npm start
Restart=always
User=careerx

[Install]
WantedBy=multi-user.target
```

### Backups

SQLite: copy `prisma/dev.db` (stop the service first, or use `sqlite3 dev.db ".backup backup.db"`).
PostgreSQL: `pg_dump "$DATABASE_URL" > backup-$(date +%F).sql`.

Restore: copy the file back / `psql "$DATABASE_URL" < backup.sql`, then restart.

Uploads live in `storage/uploads` (driver `local`) - include that folder in the backup, or set `STORAGE_DRIVER=db` so files are inside the database backup.

## Option B - Vercel Hobby (demo only)

Serverless functions have no persistent disk, so:

- use PostgreSQL (for example a free Neon database) and switch the Prisma provider as described in LOCAL_SETUP.md
- set `STORAGE_DRIVER=db` so uploads are stored in the database
- set `APP_URL` to the deployment URL, `ADMIN_EMAILS` to the owner's email and a strong `ADMIN_PASSWORD`
- build command: `npx prisma generate && npx prisma db push && next build` (or run `db push` once from your machine before the first deploy)
- Hobby is **non-commercial**: keep it as a demo, or move to a paid plan / self-hosting before charging money

## Option C - Docker

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["sh", "-c", "npx prisma db push && npm start"]
```

Mount a volume for `/app/prisma` (SQLite) and `/app/storage` (uploads), or point `DATABASE_URL` at an external PostgreSQL.

## Post-deploy checklist

- [ ] Change every seeded password, or delete the demo accounts
- [ ] Set `ADMIN_EMAILS` to the owner's email so the owner account is administrator
- [ ] Set real payment details in Admin → Settings (bank, account name, number/IBAN)
- [ ] Confirm SMTP, or accept that reset links appear in the admin email log
- [ ] Confirm the AI status card shows a connected model, or leave AI disabled and say so
- [ ] Replace sample companies and jobs with real ones (they are labelled "sample")
- [ ] Set up backups and test a restore
- [ ] Serve over HTTPS (secure cookies require it)

## Deploying to Vercel (Hobby) with a free Postgres

Vercel's filesystem is ephemeral, so the SQLite file cannot persist there. The repo ships a Postgres copy of the schema at `prisma/schema.postgres.prisma`, and a `vercel-build` script that generates the client from it, pushes the schema, seeds the sample data and builds the app.

1. Create a free Postgres database with no card required (Neon free tier, directly or through Vercel Storage).
2. In Vercel, set the build command to `npm run vercel-build` and add these environment variables:
   - `DATABASE_URL` - the Postgres connection string (use the pooled/direct URL Prisma needs for `db push`)
   - `AUTH_SECRET` - a long random string
   - `APP_URL` - `https://<your-project>.vercel.app`
   - `ADMIN_EMAILS` - comma-separated emails that become administrators on registration
   - `STORAGE_DRIVER` - `db` (uploads stored in Postgres, since the filesystem is ephemeral)
   - `AI_PROVIDER` - leave `ollama` with no reachable model: the app shows an honest "AI unavailable" state
3. Deploy. The build pushes the schema and seeds plans, skills, assessments, resources and clearly labelled sample companies/jobs.
4. Register an account and sign in to confirm the database is live.

Vercel Hobby is for non-commercial use only. See FREE_SERVICES.md.

Live demo note: the Vercel demo uses a free Prisma Postgres database (Vercel Storage, free plan, no card).
