# StackEarn Platform — Security Hardening Checklist

- Signed HS256 JWT sessions stored in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies with revocable session tracking.
- `bcryptjs` password hashing (cost factor 12); hashes stripped from all API responses.
- RBAC enforcement (`requirePermission`) on all protected `/api/v1/*` routes and admin views.
- AES-256-GCM encryption for server-managed API/SMTP/Turnstile secrets.
- Zod input validation, per-IP rate limiting, honeypot trap, and signed SVG CAPTCHA / Cloudflare Turnstile on public lead forms.
- Immutable `auditLogs` tracking logins, CRUD updates, lead actions, and role/user changes.
