# Ali's Hair Salon — Premium Barber & Men's Grooming Platform

Production-ready full-stack website, online appointment request engine, secure Admin Dashboard, Google Gemini AI lead qualification, Google Sheets CRM sync, and n8n workflow automation for **Ali's Hair Salon** (6415 Steeles Avenue East, Scarborough, ON M1X 0C7, Canada).

> **Important:** This project intentionally contains **no WhatsApp integration** of any kind. All bookings and customer enquiries flow through the website's online booking system, PostgreSQL database, email automation, and admin dashboard.

---

## Brand & Tech Stack

- **Palette:** Matte Black `#101010`, Charcoal `#202020`, Champagne Gold `#C8A76B`, Warm Ivory `#F5F1E8`, Soft White `#FFFFFF`
- **Typography:** Cormorant Garamond + Inter (`next/font/google`)
- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling & Motion:** Tailwind CSS + Framer Motion (`reducedMotion="user"`)
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** HTTP-only signed JWT cookies (`jose`) + `bcryptjs` password hashing + Role-Based Access (`OWNER`, `ADMIN`, `STAFF`)
- **AI Lead Scoring:** Google Gemini (`@google/genai`) with strict 100-point rubric and JSON schema output
- **CRM:** Google Sheets (`New Leads`, `Qualified Leads`, `Booked Appointments`, `Follow-Up`, `Lost-Inactive`)
- **Automation:** n8n authenticated webhook (`automation/n8n-alis-hair-salon-workflow.json`)
- **Email:** Nodemailer (Gmail SMTP App Password / OAuth2) with separate transactional vs. promotional consent enforcement
- **Timezone:** `America/Toronto` across booking availability, conflict checks, and notifications

---

## Pages Included

| Route | Purpose |
| --- | --- |
| `/` | Full-screen cinematic hero, featured services, philosophy, featured team, before/after showcase, testimonials carousel, map & CTA |
| `/about` | Brand story, grooming standard, and core values |
| `/services` | All 7 core services with editable placeholder pricing & durations |
| `/barbers` | Team page supporting 5–10+ barbers (placeholder profiles until owner updates) |
| `/gallery` | Masonry grid, category filters, lightbox modal, interactive before/after comparison slider |
| `/testimonials` | Five-star carousel, review cards, and moderated review submission form |
| `/book` | Online booking request system with Toronto timezone slots, conflict detection, idempotency protection, and reference number |
| `/contact` | Address, Google Maps embed, directions link, editable business hours, and contact form |
| `/privacy` | Privacy policy detailing consent, email separation, and data storage |
| `/admin` | Protected dashboard (Overview, Appointments, Customers, Services, Team, Gallery, Testimonials, AI Leads, Hours & Settings) |

---

## Quick Start (Local Development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your secrets:
   ```bash
   cp .env.example .env
   ```

   Key variables:
   - `DATABASE_URL` — PostgreSQL connection string (Neon, Supabase, Railway, or local Postgres)
   - `AUTH_SECRET` — Random 32+ character string (`openssl rand -hex 32`)
   - `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` — Initial owner login for `/admin`
   - `SMTP_USER` / `SMTP_PASS` — Gmail address (`ali.asgar31372@gmail.com`) and Google App Password
   - `GEMINI_API_KEY` — Google Gemini API key (server-side only; never prefix with `NEXT_PUBLIC_`)
   - `N8N_WEBHOOK_URL` / `N8N_WEBHOOK_SECRET` — Your hosted n8n webhook URL and shared secret
   - `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` — Google Sheets API service account

3. **Initialize PostgreSQL & seed starter data**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run prisma:seed
   ```

4. **Run locally**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

> **Preview Mode Resilience:** Even before connecting `DATABASE_URL`, every public page renders cleanly with clearly labelled development placeholder records (no fabricated prices, staff names, real reviews, hours, or phone numbers).

---

## Before Going Live — Owner Content Checklist

Sign in to `/admin` after seeding to replace all placeholders:
1. **Services & Pricing:** Enter approved CAD prices (or leave editable placeholder until finalized).
2. **Our Barbers:** Replace placeholder profiles 01–05 (and add up to 10+ staff members) with real names, titles, bios, and photos.
3. **Business Hours & Phone:** Set confirmed operating hours (Monday–Sunday) and optional salon phone number in **Hours & Settings**.
4. **Gallery & Transformations:** Add real haircut and studio photos (plus real before/after transformation images).
5. **Testimonials:** Approve genuine customer submissions and remove sample development placeholders.
6. **Admin Password:** Change `ADMIN_SEED_PASSWORD` immediately in production.

---

## Google Sheets CRM Setup (5 Categories)

Create or open the **Ali's Hair Salon CRM** Google Sheet with these exact 5 tab names:
1. `New Leads`
2. `Qualified Leads`
3. `Booked Appointments`
4. `Follow-Up`
5. `Lost-Inactive`

Share the spreadsheet (Editor access) with your `GOOGLE_SERVICE_ACCOUNT_EMAIL`. Columns written by `src/lib/sheets.ts`:
`Lead ID | Created At | Full Name | Email | Phone | Source | Requested Service | Preferred Barber | Preferred Date | Preferred Time | Total Score | Category | AI Intent | Booking Interest | Recommended Action | Summary | Consent`

---

## n8n Automation Setup

1. Open your n8n instance and choose **Import from File**.
2. Select `automation/n8n-alis-hair-salon-workflow.json`.
3. Configure credentials in n8n for:
   - Google Sheets OAuth2
   - Gmail OAuth2 (sending owner notifications to `ali.asgar31372@gmail.com`)
   - Environment variables `GEMINI_API_KEY` and `GOOGLE_SHEETS_SPREADSHEET_ID`
4. Copy the production Webhook URL into `N8N_WEBHOOK_URL` in Vercel / `.env`.
5. Set the matching shared secret in `N8N_WEBHOOK_SECRET`.

---

## Gemini AI Lead Scoring Rubric (100 Points)

| Criterion | Max Points |
| --- | --- |
| Booking intent | 35 |
| Preferred date clarity | 20 |
| Service clarity | 15 |
| Contact completeness | 15 |
| Urgency | 15 |
| **Total** | **100** |

The AI strictly analyzes submitted data only and never invents availability, prices, customer details, or appointment confirmations. When `GEMINI_API_KEY` is not yet configured, a deterministic rule-based rubric provides safe fallback scoring.

---

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repository into **Vercel**.
3. Provision a production PostgreSQL database (Neon, Supabase, or Vercel Postgres).
4. Add every environment variable from `.env.example` in Vercel **Project Settings → Environment Variables**.
5. Set Build Command to `npx prisma generate && next build`.
6. Run `npx prisma db push && npm run prisma:seed` once against the production database.
7. Verify `/sitemap.xml`, `/robots.txt`, `/book`, and `/admin`.
