# Cloudflare ₹0/Month Production Deployment & Backup Guide
## Molecular Modelling & Simulations Lab – University of Hyderabad

---

## 1. Infrastructure Architecture (₹0/month Free Tier)

| Layer | Service | Free Tier Allowance | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Hosting** | Cloudflare Pages | Unlimited bandwidth, 500 builds/month, automatic HTTPS on `*.pages.dev` | Serves the React + Vite SPA (`dist/`) |
| **Backend API** | Cloudflare Workers | 100,000 requests/day, 10ms CPU/request | Serves `/api/public/bootstrap`, `/api/auth/*`, `/api/admin/*`, `/api/media/*` |
| **SQL Database** | Cloudflare D1 | 5 GB storage, 5M rows read/day, 100k rows written/day | Stores all CMS content, users, sessions, revisions, and audit logs |
| **File & Media Storage** | Cloudflare R2 | 10 GB storage/month, 1M Class A ops, 10M Class B ops, ₹0 egress | Stores uploaded photos, research figures, and PDFs |
| **Admin Auth** | Google OAuth (ID Token) | Free (Google Cloud Console) | Server-side `RS256` JWKS verification + authorized email allowlist |

---

## 2. External Accounts & Secrets Required

### External Accounts
1. **Cloudflare Account** (Free plan — no paid add-ons required; R2 requires enabling R2 on the dashboard within the free 10 GB/month allowance).
2. **Google Cloud Console Project** (Free — for OAuth 2.0 Web Client ID).

### Worker Secrets (Set via `wrangler secret put` — NEVER commit to Git)
- `GOOGLE_CLIENT_ID`: Your Google OAuth 2.0 Client ID (must match `VITE_GOOGLE_CLIENT_ID`).
- `SESSION_SECRET`: Random 32+ byte secret (`openssl rand -hex 32`) used for HMAC-SHA256 signing of `HttpOnly` session cookies.

### Worker Non-Secret Vars (`wrangler.toml`)
- `ADMIN_ALLOWLIST_EMAILS`: Comma-separated list of authorized Google emails (e.g. `moumitasaharay@uohyd.ac.in`).
- `ALLOWED_ORIGIN`: Your Cloudflare Pages URL (e.g. `https://mms-lab-uoh.pages.dev`).

### Cloudflare Pages Environment Variables
- `VITE_API_BASE_URL`: Deployed Cloudflare Worker URL (e.g. `https://mms-lab-cms-worker.<your-subdomain>.workers.dev`).
- `VITE_GOOGLE_CLIENT_ID`: Same Google OAuth 2.0 Client ID.

---

## 3. Google OAuth Setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials**.
2. Create an **OAuth 2.0 Client ID** (Application type: **Web application**).
3. Under **Authorized JavaScript origins**, add:
   - `http://localhost:5173` (local development)
   - `https://<your-project>.pages.dev` (production Cloudflare Pages URL)
4. Copy the **Client ID** (you do **not** need a Client Secret because the Worker verifies Google's signed `RS256` ID token directly against Google's public JWKS).

---

## 4. Step-by-Step Deployment Commands

### A. Create D1 Database & R2 Bucket
```bash
npx wrangler login
npx wrangler d1 create mms-lab-db
# Copy the returned database_id into wrangler.toml

npx wrangler r2 bucket create mms-lab-media
```

### B. Apply D1 Schema & Seed Verified Lab Data
```bash
# Local testing:
npx wrangler d1 migrations apply mms-lab-db --local

# Production D1:
npx wrangler d1 migrations apply mms-lab-db --remote
```

### C. Configure Worker Secrets & Deploy Worker
```bash
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put SESSION_SECRET
npx wrangler deploy
```

### D. Deploy Frontend to Cloudflare Pages
1. Connect your GitHub repository to **Cloudflare Pages** (or run `npm run build` and `npx wrangler pages deploy dist`).
2. Build command: `npm run build`
3. Build output directory: `dist`
4. Add `VITE_API_BASE_URL` and `VITE_GOOGLE_CLIENT_ID` in **Pages → Settings → Environment variables**.

---

## 5. Independent Backup & Restore Procedures

Do **not** rely solely on Cloudflare's free-tier Time Travel recovery window.

### Option 1: One-Click Backup from Admin Portal (`/admin`)
- Sign in as Principal Investigator (`ADMIN`), open **Backups, Users & Logs**, and click:
  - **Download Full D1 Backup (JSON)** (`/api/admin/backup/export`)
  - **Export Publications (CSV)** (`/api/admin/publications/export-csv`)

### Option 2: CLI SQL Dump & Restore
```bash
# Export full SQL backup from production D1:
npx wrangler d1 export mms-lab-db --remote --output=backup-mms-lab-$(date +%F).sql

# Restore from a SQL backup into a new or existing D1 database:
npx wrangler d1 execute mms-lab-db --remote --file=backup-mms-lab-2026-12-12.sql
```

### Option 3: R2 Media Backup
- Keep a local mirror of uploaded figures/photos or use `rclone` with Cloudflare R2 S3-compatible API tokens (read-only/backup key) to sync `mms-lab-media` to institutional storage.
