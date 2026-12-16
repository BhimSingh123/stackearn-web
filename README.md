# StackEarn IT Solutions — Dynamic Website CMS, Admin Panel & CRM

Production-ready dynamic corporate website, **Admin CMS & Leads CRM Dashboard**, and **Versioned REST API (`/api/v1`)** for **StackEarn IT Solutions**, built with **Next.js 15 App Router**, **TypeScript**, **Tailwind CSS v4**, **Zod**, and **MongoDB / Mongoose** (with automatic `local-persistent` JSON fallback when `MONGODB_URI` is not set).

## Company Identity

- **Company Name:** StackEarn IT Solutions
- **Founder & CEO:** Bhim Singh Saini
- **Email:** `sales@stackearn.com`
- **Phone / WhatsApp:** `+91 7850972904`
- **Headquarters:** 3rd Floor, Monika Vihar, 50-51, Shiv Choudhary Nagar, Manyawas, Mohru Nagar, Jaipur, Rajasthan 302020, India.

---

## Platform Architecture

1. **Public Website (`/`)** — Dynamic CMS-powered corporate site with live updates for Home, About Us, 11 Services (`/services/[slug]`), 5+ Industries (`/industries/[slug]`), Portfolio Case Studies (`/portfolio/[slug]`), Blog (`/blog/[slug]`), Website Development (`/website-development`), Contact (`/contact`), Hire StackEarn (`/hire-me`), Privacy Policy, Terms & Conditions, dynamic navigation/footer/popups/announcement bar/cookie notice/maintenance mode, and StackEarn AI Assistant.
2. **Admin Dashboard (`/admin/*`)** — Role-based Admin Portal featuring Leads CRM (search, date/service filters, status pipeline, internal notes, follow-up dates, CSV export, SSE real-time notifications), full CMS editors (Pages, Services, Industries, Projects, Blogs, Team, Testimonials, Featured App, Navigation, Footer, Popups, Media Library), Forms Manager, SEO & Redirects Manager, Analytics Dashboard, Security & CAPTCHA Manager, Email/SMTP & Resend Settings, Gemini AI Assistant Config, Users & RBAC Roles, Audit Logs, and Global Site Settings + JSON Backup.
3. **Backend REST API (`/api/v1/*`)** — OpenAPI 3.1 documented API (`/api/v1/docs`) with Zod validation (`packages/shared-validation`), shared domain contracts (`packages/shared-types`, `packages/shared-constants`), RBAC enforcement, rate limiting, HMAC SVG CAPTCHA / Turnstile verification, and AES-256-GCM encrypted secret storage.

Additional monorepo configuration and documentation:
- Environment templates: `apps/website/.env.example`, `apps/admin/.env.example`, `apps/api/.env.example`, and root `.env.example`
- Deployment guide: [`infrastructure/deployment/README.md`](./infrastructure/deployment/README.md)
- API & security guide: [`infrastructure/documentation/API_AND_SECURITY.md`](./infrastructure/documentation/API_AND_SECURITY.md)

---

## Quick Start (Local Development)

```bash
npm install
cp .env.example .env.local   # optional: configure MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
npm run dev
```

- **Public Website:** `http://localhost:3000`
- **Admin Dashboard:** `http://localhost:3000/admin/login`
- **API Docs (OpenAPI):** `http://localhost:3000/api/v1/docs`

### Creating the First Super Admin

1. **Web Bootstrap:** Visit `/admin/login` on a fresh instance (when no `super_admin` exists and `SUPER_ADMIN_PASSWORD` is unset) to claim the first Super Admin account.
2. **CLI Script:**
   ```bash
   npx tsx scripts/create-super-admin.ts --email=bhim@stackearn.com --password='StrongPassword123!' --name='Bhim Singh Saini'
   ```

---

## Environment Variables

Configure variables from `.env.example`:

- `APP_URL` — Public site URL (`http://localhost:3000` or `https://stackearn.com`)
- `MONGODB_URI` — MongoDB connection string (falls back to `.data/stackearn-cms.json` if omitted)
- `JWT_SECRET` — Secret key (16+ chars) for HS256 Admin session tokens and secret encryption
- `CAPTCHA_SIGNING_SECRET` — Secret key for HMAC-SHA256 single-use SVG CAPTCHA tokens
- `GEMINI_API_KEY` — Server-side Gemini API key for the StackEarn AI Assistant
- `TURNSTILE_SECRET_KEY` / `NEXT_PUBLIC_TURNSTILE_SITE_KEY` — Optional Cloudflare Turnstile anti-spam keys
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_GSC_VERIFICATION` — Optional Google Analytics & Search Console verification
- `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` — Optional automatic Super Admin bootstrap credentials
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_FROM_EMAIL` — Outbound email configuration (or configure SMTP/Resend inside `/admin/email-settings`)

---

## Build, Typecheck & Lint

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```
