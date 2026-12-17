# StackEarn IT Solutions — Production Deployment Guide

## 1. Recommended Hosting Options

| Platform | Best For | Database | Uploaded Media (`/public/uploads`) | Real-Time SSE |
| --- | --- | --- | --- | --- |
| **VPS (Hostinger / DigitalOcean / AWS EC2) + Docker or PM2 + Nginx** *(Recommended)* | Full website + `/admin` + file uploads + SSE | MongoDB Atlas or local Mongo 7 container | Persistent local disk or volume mount | Full support |
| **Google Cloud Run / Railway / Render** | Managed container deployment with auto-SSL & GitHub CI/CD | MongoDB Atlas (M0 free or dedicated) | Persistent volume or external image URLs in Media Library | Supported |
| **Vercel** | Serverless Next.js hosting | **Required:** MongoDB Atlas (`MONGODB_URI`) | Read-only runtime disk — paste external CDN/Cloudinary/S3 URLs in Media Library | Best-effort serverless |

## 2. Pre-Deployment Checklist

1. **MongoDB Atlas (`MONGODB_URI`)**: Create cluster at https://cloud.mongodb.com, configure DB user & IP access.
2. **Cryptographic Secrets**: Generate strong 32+ byte keys for `JWT_SECRET`, `CAPTCHA_SIGNING_SECRET`, and `ADMIN_BOOTSTRAP_PASSCODE`.
3. **Domain & SSL**: Point `stackearn.com` & `www.stackearn.com` DNS records to your host and set `APP_URL="https://stackearn.com"`.
4. **Gemini API Key (`GEMINI_API_KEY`)**: Server-side key for the StackEarn AI Assistant widget & `/admin/ai-assistant`.
5. **Optional Services**:
   - **Cloudflare Turnstile**: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` (defaults to built-in SVG CAPTCHA if unset).
   - **SMTP Email Alerts**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`.
   - **Analytics / Search Console**: `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GSC_VERIFICATION`.
