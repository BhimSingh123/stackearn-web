# StackEarn IT Solutions — Production Deployment Guide

## 1. Runtime & Architecture Overview

StackEarn IT Solutions runs three decoupled logical layers sharing one validated TypeScript contract (`packages/shared-types`, `packages/shared-validation`, `packages/shared-constants`) and one centralized database:

1. **Public Website (`/`, `/about`, `/services/*`, `/industries/*`, `/portfolio/*`, `/blog/*`, `/contact`, `/hire-me`, `/website-development`)** — Dynamic Next.js App Router SSR/ISR pages hydrated directly from CMS storage.
2. **Admin Dashboard (`/admin/*`)** — Role-protected CMS, Leads CRM, Analytics, SEO, Security, Media Library, AI Settings, and Global Site Settings portal.
3. **Backend REST API (`/api/v1/*`, `/api/enquiries`, `/api/captcha`, `/api/assistant`)** — Versioned API with Zod validation, RBAC enforcement, rate limiting, CAPTCHA verification, SSE notifications, and OpenAPI v3.1 docs (`/api/v1/docs`).

Environment templates for multi-service separation are provided under:
- `apps/website/.env.example`
- `apps/admin/.env.example`
- `apps/api/.env.example`
- Root `.env.example` (unified deployment)

---

## 2. Database Setup (MongoDB Atlas or Self-Hosted MongoDB)

When `MONGODB_URI` is configured, `lib/server/db.ts` connects via Mongoose, seeds initial CMS collections automatically if empty, and maintains schemas/indexes defined in `lib/server/mongo-models.ts`.

When `MONGODB_URI` is omitted (e.g., local preview), the server transparently operates in `local-persistent` mode storing atomic JSON snapshots in `.data/stackearn-cms.json`.

### Recommended Production Steps
1. Provision a MongoDB 7+ cluster (e.g., MongoDB Atlas) with TLS enabled and restricted IP allowlists.
2. Set `MONGODB_URI` in production secrets.
3. Generate strong 32+ byte secrets for `JWT_SECRET` and `CAPTCHA_SIGNING_SECRET`:
   ```bash
   openssl rand -base64 32
   ```
4. Set `APP_URL` to your canonical HTTPS domain (e.g. `https://stackearn.com`).

---

## 3. Initial Super Admin Provisioning

Two supported ways to claim the initial Super Admin account without hardcoding credentials:

### Option A — First-Time Secure Web Bootstrap (`/admin/login`)
If zero `super_admin` users exist and `SUPER_ADMIN_PASSWORD` is unset, `/admin/login` unlocks a one-time setup form (`POST /api/v1/auth/bootstrap`). Once the first Super Admin is created, bootstrap locks permanently (`409 Conflict`).

### Option B — CLI Provisioning Script (`scripts/create-super-admin.ts`)
```bash
npx tsx scripts/create-super-admin.ts \
  --email=bhim@stackearn.com \
  --password='YourStrongPassword!2026' \
  --name='Bhim Singh Saini'
```
Or supply `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` in `.env` and run `npx tsx scripts/create-super-admin.ts`.

---

## 4. Build, Start & Reverse Proxy

```bash
npm ci
npm run build
npm run start
```

- Bind behind Nginx / Cloudflare / Caddy terminating TLS 1.3.
- Forward `X-Forwarded-For`, `X-Forwarded-Host`, and `X-Forwarded-Proto` headers so rate limiting, audit logs, and cookie CSRF origin checks operate accurately.
- Ensure persistent storage volume mounts for `public/uploads/` (if storing uploaded media locally) and `.data/` (if using local-persistent mode).

---

## 5. Backup & Disaster Recovery

- **JSON Backup Export (Admin / API):** Authenticated `super_admin` or `settings:manage` users can download a sanitized JSON snapshot (excluding encrypted secrets and password hashes) via **Admin → Settings → Export JSON Backup** or `GET /api/v1/settings?backup=json`.
- **MongoDB Snapshots:** Schedule daily `mongodump` / Atlas continuous backups covering `leads`, `users`, `roles`, `pages`, `services`, `industries`, `projects`, `blogs`, `site_settings`, `seo_settings`, and `audit_logs`.
- **Media Assets:** Back up `public/uploads/` alongside database snapshots.
