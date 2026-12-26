# Security Audit & Protection Report

**Project:** Molecular Modelling & Simulations Lab (MMS Lab) Website — University of Hyderabad  
**Last Updated:** 26 December 2026  
**Overall Status:** Verified (Worker TypeScript typecheck `0` errors & Vite production build passing)

This document explains—in simple, non-technical English—all the security and reliability protections built into the website and its Cloudflare backend, along with what could have gone wrong if each protection were missing.

---

## 1. Authentication, Login & Access Control

### 1.1 Google Sign-In Verification (No Passwords Stored)
- **What Was Added:** Admin login (`worker/src/auth.ts`) uses Google OAuth 2.0 ID tokens verified cryptographically against Google's official public keys (`RS256` JWKS). Only allowlisted laboratory accounts or active users in the `admin_users` table can sign in.
- **What Could Have Happened Without It:** Anyone on the internet could have tried guessing weak passwords or logging in with a personal Gmail account to edit lab publications, team profiles, or announcements.

### 1.2 Secure HttpOnly Session Cookies (Zero Tokens in `localStorage`)
- **What Was Added:** Admin login sessions are stored in `HttpOnly`, `SameSite=Lax`, `Secure` (on HTTPS) cookies (`mms_admin_session`), never in `localStorage`. Browser storage is used only for non-sensitive preferences and caching (light/dark theme `mms-lab-theme`, public page bootstrap cache `mms-lab-bootstrap-cache-v1`, scroll positions `mms-lab-scroll-positions-v1`, and optional UI feature flags `mms-lab-feature-flags`).
- **What Could Have Happened Without It:** If login tokens were stored in `localStorage`, any malicious browser script or extension could read the token and hijack the Admin session.

### 1.3 Login Rate Limiting & Lockout
- **What Was Added:** Repeated failed login attempts from the same hashed IP address are tracked in D1 (`checkLoginRateLimit` and `recordFailedLogin` in `worker/src/security.ts`). After 5 failed attempts within 15 minutes, login is temporarily locked for 15 minutes.
- **What Could Have Happened Without It:** Automated bots could hammer the login endpoint thousands of times per minute without restriction.

### 1.4 Server-Side Role Permissions & Publish Guard
- **What Was Added:** Every protected `/api/admin/*` route verifies the user's session and role (`ADMIN` vs `EDITOR`) on the server (`worker/src/index.ts`, `worker/src/handlers/admin.ts`). `EDITOR` accounts can only save `draft` items—only the Principal Investigator (`ADMIN`) can publish, archive, export backups, permanently delete records, or manage users.
- **What Could Have Happened Without It:** A lower-privilege `EDITOR` account (or a crafted API request) could have bypassed approval and published unreviewed changes directly to the live website.

---

## 2. Input Validation, XSS & File Upload Protection

### 2.1 Text Sanitization & Safe URL Validation
- **What Was Added:** All admin-submitted text fields (`title`, `full_name`, `abstract`, `short_bio`, `description`, `summary`, `full_content`, `location`, etc.) are cleaned via `sanitizeText()`, and all URL fields (`doi_url`, `scholar_url`, `pdf_url`, `photo_url`, `image_url`, `external_url`, `internal_route`, CTA URLs, Scholar/Maps URLs) are checked via `validateSafeUrl()` (`worker/src/security.ts`, `worker/src/handlers/admin.ts`, `worker/src/index.ts`). Dangerous schemes like `javascript:`, `data:`, `vbscript:`, and `file:` are rejected.
- **What Could Have Happened Without It:** A malicious or accidental `javascript:` link or `<script>` tag saved into the database could execute unwanted code in a visitor's browser (Cross-Site Scripting / XSS).

### 2.2 React Auto-Escaping & Zero Unsafe HTML Sinks
- **What Was Added:** The frontend (`src/`) avoids `dangerouslySetInnerHTML` and `innerHTML`, letting React safely escape all rendered text.
- **What Could Have Happened Without It:** Unescaped HTML in titles, bios, or abstracts could break page layout or run injected scripts.

### 2.3 Strict File Upload Validation (Both Frontend & Backend)
- **What Was Added:**
  - **Backend (`worker/src/handlers/admin.ts`, `worker/src/security.ts`):** Checks actual binary file signatures (`validateMagicBytes` for JPEG, PNG, WebP, and PDF—not just the filename), cleans filenames with `sanitizeFilename()`, rejects SVG files, and enforces size caps (`600 KB` for images, `5 MB` for PDFs). Media served from `/api/media/*` includes `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'; sandbox` (for non-PDF files).
  - **Frontend (`src/utils/uploadValidation.ts`):** Validates file extension, MIME type, SVG rejection, and size limits *before* and *after* image compression across Notice attachments, Team/Media photo uploaders, Media Library, and CSV publication imports (`.csv`, max `2 MB`). Upload pickers no longer list `.svg`.
- **What Could Have Happened Without It:** Someone could rename a harmful script or HTML file to `.jpg` or `.pdf`, upload it, or upload oversized files that waste storage or break the upload request.

### 2.4 Parameterized Database Queries (SQL Injection Protection)
- **What Was Added:** Every D1 SQLite query uses `.prepare(...).bind(...)` placeholders instead of string concatenation.
- **What Could Have Happened Without It:** Specially crafted text in a form or search parameter could alter SQL queries to read, corrupt, or delete database records.

---

## 3. Network, Origin & Browser Protections

### 3.1 CSRF & Origin Verification
- **What Was Added:** `verifyAllowedOrigin()` checks `Origin`, `Referer`, and `Sec-Fetch-Site` headers on every state-changing request (`POST`, `PUT`, `PATCH`, `DELETE`), rejecting unknown origins. In addition, `verifyCsrfHeader()` requires the custom `X-Requested-With: fetch` header (automatically sent by `src/lib/cmsApi.ts`) on all state-changing requests.
- **What Could Have Happened Without It:** If an admin visited another malicious website while logged in, that site could silently submit hidden requests to modify or delete lab content (Cross-Site Request Forgery).

### 3.2 Strict CORS Rules
- **What Was Added:** `getCorsHeaders()` (`worker/src/utils.ts`) only sends `Access-Control-Allow-Origin` when the requesting origin is explicitly listed in `ALLOWED_ORIGIN`, with no wildcard (`*`) fallback.
- **What Could Have Happened Without It:** Unknown external websites could read responses from the Worker API using an authenticated user's browser session.

### 3.3 Content Security Policy (CSP) & Security Headers
- **What Was Added:**
  - **Frontend (`public/_headers`):** Enforces `Strict-Transport-Security` (HSTS), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (disabling camera, mic, geolocation, payment), and a strict `Content-Security-Policy` including explicit `media-src 'self' blob:` and `worker-src 'self' blob:` rules alongside trusted origins (`files.rcsb.org`, `accounts.google.com`, `fonts.googleapis.com`, `fonts.gstatic.com`, `www.google.com`, `*.workers.dev`, `*.pages.dev`).
  - **Backend API (`worker/src/security.ts`):** Every JSON API response now also includes `Strict-Transport-Security`, `Permissions-Policy`, and `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`.
- **What Could Have Happened Without It:** Attackers could embed the site inside a hidden iframe (clickjacking), or an injected script could send data out to arbitrary external servers.

---

## 4. API & Secrets Hygiene

### 4.1 SSRF & API Quota Protection (Google Scholar Sync)
- **What Was Added:** The Worker only makes outbound requests to two fixed services (`googleapis.com` for OAuth verification and `serpapi.com` for Google Scholar sync). In `worker/src/handlers/scholarSync.ts`, the Scholar `authorId` is validated against `/^[a-zA-Z0-9_-]{6,32}$/`, and manual syncs have a 5-minute cooldown (`429` if clicked repeatedly).
- **What Could Have Happened Without It:** Repeated clicks could exhaust the free SerpApi monthly quota (`100 searches/month`), or an invalid `authorId` could cause broken API requests.

### 4.2 Server-Side Secrets & Clean Logs
- **What Was Added:** Sensitive keys (`SERPAPI_KEY`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`) live only in Cloudflare Worker secrets—never in frontend code. Security audit logs hash client IPs with SHA-256 (`ip_hash`) instead of storing raw IP addresses.
- **What Could Have Happened Without It:** Any secret placed in frontend JavaScript would be visible to every visitor via browser DevTools, allowing anyone to abuse API keys.

### 4.3 Disabled Production Source Maps & Clean Dependencies
- **What Was Added:** `vite.config.ts` keeps production source maps disabled (Vite default), so `.map` files are not published to `dist/`.
- **What Could Have Happened Without It:** Public `.map` files would expose readable original source code, and outdated packages could introduce known security flaws.

---

## 5. Recent Security & Reliability Updates (26 December 2026)

This section summarizes the latest improvements in plain language so they are easy to review and explain:

### 5.1 Complete Server-Side Input Validation
- **Simple Meaning:** Even if someone bypasses the browser form and sends data directly to the server, the server now double-checks every important field before saving it.
- **What Was Added:**
  - Safe JSON parser (`readJsonObject` in `worker/src/utils.ts`) returns a clean `400 Bad Request` error for broken/invalid JSON instead of crashing with a `500` error.
  - Strict checks (`worker/src/security.ts`, `worker/src/index.ts`, `worker/src/handlers/admin.ts`) for valid email format, role values (`ADMIN`/`EDITOR`), active flag (`0`/`1`), content status (`draft`/`published`/`archived`), publication year range (`1950–2100`), non-negative whole-number citations, safe URLs on settings/homepage CTA links, and a `500`-row cap on CSV imports.
  - *(Note: The public Contact & Opportunities form does not send data to a backend server—it only opens the visitor's chosen email client.)*

### 5.2 Extra Layer of CSRF Protection
- **Simple Meaning:** Think of this like a secret handshake that ensures edit/delete requests genuinely came from our own website and not from another open browser tab.
- **What Was Added:** Required `X-Requested-With: fetch` custom header check (`verifyCsrfHeader`) and `Sec-Fetch-Site` check alongside existing `Origin`/`Referer` verification.

### 5.3 Stricter Upload Rules on the Website (Matching the Server)
- **Simple Meaning:** Invalid or oversized files are now blocked immediately in the browser with a clear message before waiting for upload.
- **What Was Added:** Shared validator (`src/utils/uploadValidation.ts`) blocking SVG files, checking both file extension and type, capping raw images (`10 MB`), compressed images (`600 KB`), PDFs (`5 MB`), and CSVs (`2 MB`). Removed `.svg` from file-picker `accept` attributes.

### 5.4 Removed Visible Admin Button from Footer
- **Simple Meaning:** Regular website visitors no longer see an "Admin Portal" button in the footer, reducing unnecessary attention to the login page. Authorized staff can still open `/admin` directly by typing the URL.
- **What Was Added:** Removed the footer `/admin` link in `src/components/layout/Footer.tsx`. *(Important: Real protection still comes from server-side Google OAuth, role checks, and cookies—hiding the button is purely to keep the UI clean and avoid drawing attention.)*

### 5.5 Live Health Checks & Lightweight Error Tracking
- **Simple Meaning:** We can quickly check whether the website backend and database are healthy, and unexpected browser crashes are logged cleanly for debugging.
- **What Was Added:**
  - `GET /api/health` now tests live D1 database connectivity (`SELECT 1`), reports response latency and R2 status, and returns HTTP `503` if degraded.
  - Lightweight client error tracker (`src/lib/errorTracker.ts`) connected to `ErrorBoundary` sends sanitized crash summaries (max 5 per session, deduplicated) to `POST /api/public/telemetry/error`, which logs structured JSON to Cloudflare Observability without filling up the database.

### 5.6 Automatic Dependency Updates (Dependabot)
- **Simple Meaning:** GitHub automatically checks every Monday for outdated or patched software libraries and suggests safe update pull requests so security fixes aren't missed.
- **What Was Added:** `.github/dependabot.yml` configured for weekly grouped `npm` and `github-actions` updates.

### 5.7 Isolated Staging Environment Setup
- **Simple Meaning:** A separate test setup configuration lets us try out big changes without risking the live lab website or real database.
- **What Was Added:** `[env.staging]` configuration in `wrangler.toml` (with a separate worker name and commented staging D1 database template) plus `npm run build:staging`, `npm run deploy:staging`, and `npm run typecheck:worker` scripts.

### 5.8 User-Facing Safety & Reliability Improvements
- **Simple Meaning:** If the internet glitches or an admin accidentally hides/deletes a notice, the site handles it gracefully instead of breaking or losing work silently.
- **What Was Added:**
  - Global `ErrorBoundary` with **Retry** / **Reload Page** buttons, plus live CMS sync & Admin dashboard error banners with **Retry**.
  - Toast notifications and **Undo** buttons in Admin Notices (undo hide/show, undo NEW badge, restore deleted notice snapshot).
  - Browser caching headers (`public/_headers`), API `ETag` / `304 Not Modified`, and safe local bootstrap cache for faster loads and offline resilience.
  - Keyboard navigation (arrow keys on navbar, mobile drawer focus trap, `Space`/`K`/`F` shortcuts on hero video) and preserved scroll position on browser Back/Forward.

---

## Remaining Manual Operational Check
- Run `npm audit --omit=dev` periodically on a machine with internet access (or review weekly Dependabot PRs on GitHub).
- Before using staging, create a separate D1 database and set separate staging secrets with `--env staging`.
