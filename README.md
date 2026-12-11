# StackEarn IT Solutions — Corporate Website

Public-facing corporate website for **StackEarn IT Solutions**, built with **Next.js 15 App Router**, **TypeScript**, and **Tailwind CSS v4**.

## Company Identity

- **Company Name:** StackEarn IT Solutions
- **Founder & CEO:** Bhim Singh Saini
- **Email:** `sales@stackearn.com`
- **Phone / WhatsApp:** `+91 7850972904`
- **Headquarters:** 3rd Floor, Monika Vihar, 50-51, Shiv Choudhary Nagar, Manyawas, Mohru Nagar, Jaipur, Rajasthan 302020, India.

## Key Features & Architecture

- **Dark Technology Design System:** Atmospheric dark surfaces (`#050816`, `#080E20`, `#0B1428`), cyan & electric blue accents (`#00C8F0`, `#0866D5`), subtle dot-grid backdrop, glassmorphic cards, prominent dark-navy hero showcase artwork (`/public/assets/aistudio/image_ca9c1c30.png`), official StackEarn branding (`/public/assets/aistudio/image_5475c754.png`), and Founder & CEO portrait (`/public/assets/aistudio/WhatsApp_Image_2026-12-12_at_01.31.26_d81661a5.jpeg`) cleanly framed on `/about` and `/hire-me`.
- **Floating StackEarn AI Assistant (`/api/assistant`, `/lib/ai-knowledge.ts`, `components/AiAssistantWidget.tsx`):** Circular StackEarn AI Assistant avatar widget (`/public/images/stackearn-ai-assistant-avatar.jpg`) and responsive chat drawer powered server-side by `@google/genai` (`GEMINI_API_KEY`). Strictly grounded in `/lib/ai-knowledge.ts`, protected by IP sliding-window rate limiting (`20 req / 5 min`), prompt-injection filtering, English + Hindi/Hinglish bilingual guidance, clear-chat reset, and direct Quote / Hire / WhatsApp fallback links when unconfigured.
- **11 Dedicated Service Detail Pages (`/services/[slug]`):** Individual SEO-optimized pages (plus permanent redirects for `/services/web-development` and `/services/meta-ads`) for:
  - Website Development
  - Mobile App Development
  - Custom Software Development
  - CRM & ERP Development
  - E-commerce Development
  - UI/UX Design
  - SEO & Digital Marketing
  - Meta Ads Management
  - IT Consulting
  - Cloud & Backend Solutions
  - AI Development & Automation
- **5 Header-Only Industry Solutions (`/industries` & `/industries/[slug]`):** Dedicated header mega-menu + mobile dropdown navigation and SEO-optimized industry pages for **Healthcare**, **E-commerce**, **Real Estate**, **Live Streaming**, and **Education** with tailored visuals (`/public/images/industry-*.jpg`), 12 structured sections, JSON-LD, and quote capture.
- **Hire / Collaboration Page (`/hire-me` & `components/HireConsultationForm.tsx`):** Company collaboration landing page highlighting Founder & CEO **Bhim Singh Saini**, core capabilities, 5 non-fabricated engagement models, interactive technology explorer, real portfolio previews, 6-step engagement flow, and a CAPTCHA-protected Hire Consultation form backed by `/api/enquiries`.
- **Real Portfolio Case Studies (`/portfolio/[slug]`):** Expanded case-study layouts with genuine client visuals and bespoke 16:9 dark-tech showcases, multi-view interactive galleries, architecture breakdowns, challenges, solution approach, feature lists, verified technologies, external links, and related projects (`Tirthankara`, `Beego Live`, `Bindash Voice / Bindas Family Agency`, `Rihanta Estates`, `Jeeva Estates`, `Property & Visitor Management App`).
- **Blog & Engineering Guides (`/blog` & `/blog/[slug]`):** Searchable, filterable articles (13 topics) with topic-matched featured and mid-article visuals, H2/H3 structure, computed reading times, tables of contents, internal links, and social sharing.
- **Client-Specific Testimonial Drafts:** Tailored testimonial drafts for **Pawan Jain**, **Mrs. Ruby Jain**, **UmaShanker G**, and **Mrs. Goranti**, explicitly labeled as `Proposed Draft · Pending Client Approval` with zero fabricated ratings or review schema.
- **Legal & Compliance Pages (`/privacy-policy` & `/terms-and-conditions`):** 20-section Privacy Policy accurately covering website forms, anti-spam verification, AI Assistant Gemini processing, and server protections, plus 23-section Terms & Conditions (with `/terms` permanently redirecting to `/terms-and-conditions`).
- **Request A Quote & Server-Side Anti-Spam (`/api/captcha` & `/api/enquiries`):** Dynamic SVG CAPTCHA with HMAC-SHA256 single-use token consumption, server-side input validation, and file attachment checks (`.pdf`, `.doc`, `.docx`, `.zip`, `.png`, `.jpg`, `.jpeg`, max `10MB`).
- **Technical SEO:** Route-level canonical URLs, Open Graph & Twitter tags, dynamic `/sitemap.xml` and `/robots.txt`, and Schema.org JSON-LD (`Organization`, `ProfessionalService`, `WebSite`, `Service`, `FAQPage`, `SoftwareApplication`, `CreativeWork`, `BlogPosting`, `ContactPage`, `WebPage`, `BreadcrumbList`).

## Environment Variables

Configure environment variables based on `.env.example`:

- `APP_URL` — Public site URL (e.g. `https://stackearn.com` in production or local preview URL) used for canonical links, Open Graph URLs, `sitemap.xml`, and `robots.txt`.
- `CAPTCHA_SIGNING_SECRET` — Server-side secret used to sign and verify `/api/captcha` tokens.
- `GEMINI_API_KEY` — Server-side secret required for `/api/assistant` Gemini responses.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Verification

```bash
npm run lint
npm run build
npm run start
```

## Pending Company & Legal Approvals

Per StackEarn's zero-fabrication policy, confirm or supply the following items before final commercial release:

1. **Legal Counsel Sign-Off:** Review and confirm marked `[Company Confirmation Required]` notices in `/privacy-policy` and `/terms-and-conditions` (retention periods, payment/billing milestones, warranty/defect terms, governing law & Jaipur/Rajasthan jurisdiction clause).
2. **Approved Client Testimonials:** Written sign-off or final edits on the four client-specific testimonial drafts (**Pawan Jain**, **Mrs. Ruby Jain**, **UmaShanker G**, **Mrs. Goranti**) before removing the `Pending Client Approval` badge.
3. **Real Product Screenshots & Play Store Captures (Optional Upgrade):** Additional authorized screenshots for `Property & Visitor Management App` and extended case-study views.
4. **Enquiry Storage / Mailer Integration:** Connect `/app/api/enquiries/route.ts` to StackEarn's production email/CRM/Admin webhook endpoint (currently persists validated enquiry records server-side in memory with reference ID receipts).
