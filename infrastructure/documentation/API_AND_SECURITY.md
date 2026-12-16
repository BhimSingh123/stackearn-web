# StackEarn Platform — API v1 & Security Architecture

## 1. API Catalog & OpenAPI Specification

Machine-readable OpenAPI 3.1 documentation is served dynamically at:
- `GET /api/v1/docs`
- `GET /api/v1/health`

### Core Route Groups
| Endpoint Group | Methods | Access | Notes |
|---|---|---|---|
| `/api/v1/auth/[action]` | `GET`, `POST` | Public (`bootstrap-status`, `bootstrap`, `login`) / Auth (`me`, `logout`) | Issues HS256 JWT + `HttpOnly; SameSite=Lax` cookie (`se_admin_session`) |
| `/api/v1/leads/public` | `POST` | Public (rate-limited + CAPTCHA/Turnstile) | Creates CRM lead (`SE-YYYY-XXXX`), detects duplicates, emits SSE alert, optional Resend email |
| `/api/v1/leads`, `/api/v1/leads/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | `leads:read`, `leads:create`, `leads:update`, `leads:delete`, `leads:export` | Supports `search`, `status`, `source`, `service`, `from`, `to`, `export=csv`, notes & timeline |
| `/api/v1/[resource]` (`projects`, `services`, `industries`, `pages`, `blogs`, `team`, `testimonials`, `users`, `roles`, `redirects`) | `GET`, `POST` | Public read for published CMS content; RBAC write | Validated with Zod schemas from `packages/shared-validation` |
| `/api/v1/[resource]` singletons (`featured-app`, `footer`, `navigation`, `popups`, `settings`, `seo`) | `GET`, `PUT` | Public safe subset; RBAC write | `settings` returns JSON backup when `?backup=json` |
| `/api/v1/media`, `/api/v1/media/[id]` | `GET`, `POST`, `DELETE` | `media:read`, `media:upload`, `media:delete` | Validates file extensions, MIME types, max file size, and safe upload paths |
| `/api/v1/analytics`, `/api/v1/analytics/track` | `GET`, `POST` | Public telemetry track / `analytics:view` read | Real DB KPIs + custom date range (`7d`, `30d`, `90d`, `custom`) |
| `/api/v1/ai`, `/api/assistant` | `GET`, `POST`, `PUT` | `ai:manage` / Public chat (rate-limited) | Server-side `@google/genai` with prompt-injection guard and no client key exposure |
| `/api/v1/audit-logs` | `GET` | `audit:view` | Immutable chronological admin & security action trail |
| `/api/v1/notifications`, `/api/v1/notifications/stream` | `GET`, `PATCH` | Authenticated admins | Real-time Server-Sent Events (SSE) stream for new leads |

---

## 2. RBAC Role & Permission Matrix

Five built-in system roles (plus unlimited custom roles via `/admin/roles`):

- **`super_admin`** — Full access to every permission including `users:manage`, `roles:manage`, `security:manage`, `email:manage`, `ai:manage`, `audit:view`, and `settings:manage`.
- **`admin`** — Full CMS & CRM operations (`leads:*` except destructive super-admin restrictions, `projects:*`, `services:*`, `industries:*`, `pages:*`, `blogs:*`, `team:manage`, `testimonials:manage`, `media:*`, `navigation:manage`, `footer:manage`, `popups:manage`, `forms:manage`, `seo:manage`, `analytics:view`).
- **`content_manager`** — `pages:*`, `blogs:*`, `projects:read/write/publish`, `team:manage`, `testimonials:manage`, `media:read/upload`, `featured_app:manage`.
- **`lead_manager`** — `leads:read/create/update/export/assign`, `analytics:view`.
- **`seo_manager`** — `seo:manage`, `pages:read`, `blogs:read`, `analytics:view`.

---

## 3. MongoDB Collections & Indexing

Defined in `lib/server/mongo-models.ts`:
- `users` (`id`, `email` unique, `roleSlug`, `status`)
- `roles` (`id`, `slug` unique)
- `sessions` (`id`, `userId`, `active`)
- `leads` (`id`, `leadId` unique, `email`, `phone`, `serviceRequired`, `leadSource`, `status`, `assignedToId`, `submittedAt`, text index on `fullName`)
- `lead_notes`, `lead_activities`, `notifications`
- `pages`, `services`, `industries`, `projects`, `blogs`, `team_members`, `testimonials`, `media`, `redirects`
- `site_settings`, `seo_settings`, `footer_settings`, `popup_settings`, `featured_apps`, `navigation`, `ai_settings`
- `audit_logs`, `analytics_events`

---

## 4. Security Hardening Checklist

- [x] **Passwords:** Hashed with `bcryptjs` (cost factor 12). Never returned in API responses.
- [x] **Sessions & Auth:** Signed HS256 JWT tokens (`jose`) paired with tracked server-side sessions (`sessions` collection) supporting instant revocation on logout.
- [x] **CSRF Origin Protection:** Cookie-authenticated mutations verify `Origin` / `X-Forwarded-Host` matches `Host`.
- [x] **Encrypted Secrets:** Admin-configured API keys (`geminiApiKey`, `turnstileSecretKey`, `smtpPass`) are encrypted at rest with AES-256-GCM (`lib/server/security.ts`) and never returned in plaintext to clients.
- [x] **Anti-Spam Verification:** HMAC-SHA256 single-use SVG CAPTCHA tokens (`/api/captcha`), optional Cloudflare Turnstile verification (`siteverify`), and per-form enable/CAPTCHA controls.
- [x] **Rate Limiting:** Sliding-window rate limits on public login, enquiry submissions, and AI assistant routes.
- [x] **Upload Security:** Strict allowlist (`PNG`, `JPG`, `WEBP`, `GIF`, `PDF`, `DOC`, `DOCX`, `ZIP`, `TXT`, `MP4`, `WEBM`), MIME matching, path-traversal protection (`resolveSafeUploadPath`), and configurable max MB limit.
- [x] **XSS & Header Hardening:** Sanitized text inputs (`sanitizePlainText`, `stripHtmlTags`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` / CSP-ready responses.
