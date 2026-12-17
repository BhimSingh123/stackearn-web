# StackEarn Platform — REST API Reference (`/api/v1`)

Live OpenAPI 3.0 specification: `/api/v1/docs`.

- **Public**: `GET /api/v1/health`, `GET /api/v1/public-bundle`, `GET /api/v1/captcha`, `POST /api/v1/leads`, `POST /api/v1/analytics/track`, `POST /api/assistant`
- **Auth**: `GET /api/v1/auth/bootstrap-status`, `POST /api/v1/auth/bootstrap`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/sessions`
- **Admin CRM & CMS**: `/api/v1/leads`, `/api/v1/leads/[id]`, `/api/v1/[resource]` & `/api/v1/[resource]/[id]` (`pages`, `services`, `industries`, `projects`, `blogs`, `team`, `testimonials`, `featured-app`, `footer`, `navigation`, `popups`, `seo`, `settings`, `users`, `roles`, `audit-logs`), `/api/v1/media`, `/api/v1/ai`, `/api/v1/notifications`, `/api/v1/notifications/stream`, `/api/v1/analytics`
