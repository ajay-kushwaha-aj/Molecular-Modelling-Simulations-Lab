# Security Audit & Protection Report

**Project:** Molecular Modelling & Simulations Lab (MMS Lab) Website — University of Hyderabad  
**Last Updated:** 13 December 2026  
**Overall Status:** Verified (`0` production dependency vulnerabilities, Worker TypeScript & Vite production build passing)

This document explains—in simple, non-technical English—all the security protections built into the website and its optional Cloudflare backend, along with what could have gone wrong if each protection were missing.

---

## 1. Authentication, Login & Access Control

### 1.1 Google Sign-In Verification (No Passwords Stored)
- **What Was Added:** Admin login (`worker/src/auth.ts`) uses Google OAuth 2.0 ID tokens verified cryptographically against Google's official public keys (`RS256` JWKS). Only allowlisted emails (such as `moumitasaharay@uohyd.ac.in`) or active users in the `admin_users` table can sign in.
- **What Could Have Happened Without It:** Anyone on the internet could have tried guessing weak passwords or logging in with a personal Gmail account to edit lab publications, team profiles, or announcements.

### 1.2 Secure HttpOnly Session Cookies (Zero Tokens in `localStorage`)
- **What Was Added:** Admin login sessions are stored in `HttpOnly`, `SameSite=Lax` cookies (`mms_admin_session`), not in `localStorage`. Only the light/dark theme preference (`mms-lab-theme`) is stored in `localStorage`.
- **What Could Have Happened Without It:** If login tokens were stored in `localStorage`, any malicious browser script or extension could read the token and hijack the Admin session.

### 1.3 Login Rate Limiting & Lockout
- **What Was Added:** Repeated failed login attempts from the same hashed IP address are tracked in D1 (`checkLoginRateLimit` and `recordFailedLogin` in `worker/src/security.ts`). After 5 failed attempts within 15 minutes, login is temporarily locked for 15 minutes.
- **What Could Have Happened Without It:** Automated bots could hammer the login endpoint thousands of times per minute without restriction.

### 1.4 Server-Side Role Permissions & Publish Guard
- **What Was Added:** Every protected `/api/admin/*` route verifies the user's session and role (`ADMIN` vs `EDITOR`) on the server (`worker/src/index.ts`, `worker/src/handlers/admin.ts`). We also removed the `_allowEditorPublish` bypass so `EDITOR` accounts can only save `draft` items—only the Principal Investigator (`ADMIN`) can publish, archive, export backups, or manage users.
- **What Could Have Happened Without It:** A lower-privilege `EDITOR` account (or a crafted API request) could have bypassed approval and published unreviewed changes directly to the live website.

---

## 2. Input Validation, XSS & File Upload Protection

### 2.1 Text Sanitization & Safe URL Validation
- **What Was Added:** All admin-submitted text fields (`title`, `full_name`, `abstract`, `short_bio`, `description`, `summary`, `full_content`, `location`, etc.) are cleaned via `sanitizeText()`, and all URL fields (`doi_url`, `scholar_url`, `pdf_url`, `photo_url`, `image_url`, `external_url`, `internal_route`, etc.) are checked via `validateSafeUrl()` (`worker/src/security.ts`, `worker/src/handlers/admin.ts`). Dangerous schemes like `javascript:`, `data:`, `vbscript:`, and `file:` are rejected.
- **What Could Have Happened Without It:** A malicious or accidental `javascript:` link or `<script>` tag saved into the database could execute unwanted code in a visitor's browser (Cross-Site Scripting / XSS).

### 2.2 React Auto-Escaping & Zero Unsafe HTML Sinks
- **What Was Added:** The entire frontend (`src/`) avoids `dangerouslySetInnerHTML` and `innerHTML`, letting React safely escape all rendered text.
- **What Could Have Happened Without It:** Unescaped HTML in titles, bios, or abstracts could break page layout or run injected scripts.

### 2.3 Strict File Upload Validation (Magic Bytes & Size Caps)
- **What Was Added:** Uploaded images and PDFs (`worker/src/handlers/admin.ts`, `worker/src/security.ts`) are checked by their actual binary file signature (`validateMagicBytes` for JPEG, PNG, WebP, and PDF—not just the filename), filenames are cleaned with `sanitizeFilename()`, and file sizes are capped (`600 KB` for images, `5 MB` for PDFs). Uploaded media served from `/api/media/*` includes `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'; sandbox`.
- **What Could Have Happened Without It:** Someone could rename a harmful script or HTML file to `.jpg` or `.pdf`, upload it, and trick browsers into executing it, or upload huge files to fill up R2 storage.

### 2.4 Parameterized Database Queries (SQL Injection Protection)
- **What Was Added:** Every D1 SQLite query uses `.prepare(...).bind(...)` placeholders instead of string concatenation.
- **What Could Have Happened Without It:** Specially crafted text in a form or search parameter could alter SQL queries to read, corrupt, or delete database records.

---

## 3. Network, Origin & Browser Protections

### 3.1 CSRF & Origin Verification
- **What Was Added:** `verifyAllowedOrigin()` (`worker/src/security.ts`) checks the `Origin` and `Referer` headers on every state-changing request (`POST`, `PUT`, `PATCH`, `DELETE`) and rejects requests from unknown origins.
- **What Could Have Happened Without It:** If an admin visited another malicious website while logged in, that site could silently submit requests to modify or delete lab content (Cross-Site Request Forgery).

### 3.2 Strict CORS Rules
- **What Was Added:** `getCorsHeaders()` (`worker/src/utils.ts`) only sends `Access-Control-Allow-Origin` when the requesting origin is explicitly listed in `ALLOWED_ORIGIN`, with no wildcard (`*`) fallback.
- **What Could Have Happened Without It:** Unknown external websites could read responses from the Worker API using an authenticated user's browser session.

### 3.3 Content Security Policy (CSP) & Security Headers
- **What Was Added:** `public/_headers` enforces `Strict-Transport-Security` (HSTS), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (disabling camera, mic, geolocation, payment), and a tightened `Content-Security-Policy` restricting `connect-src` to `'self'`, `https://files.rcsb.org`, `https://accounts.google.com`, `https://*.workers.dev`, and `https://*.pages.dev`.
- **What Could Have Happened Without It:** Attackers could embed the site inside a hidden iframe (clickjacking), or an injected script could send data out to arbitrary external servers.

---

## 4. API & Secrets Hygiene

### 4.1 SSRF & API Quota Protection (Google Scholar Sync)
- **What Was Added:** The Worker only makes outbound requests to two fixed services (`googleapis.com` for OAuth verification and `serpapi.com` for Google Scholar sync). In `worker/src/handlers/scholarSync.ts`, the Scholar `authorId` is validated against `/^[a-zA-Z0-9_-]{6,32}$/`, and manual syncs have a 5-minute cooldown (`429` if clicked repeatedly).
- **What Could Have Happened Without It:** Repeated clicks could exhaust the free SerpApi monthly quota (`100 searches/month`), or an invalid `authorId` could cause broken API requests.

### 4.2 Server-Side Secrets & Clean Logs
- **What Was Added:** Sensitive keys (`SERPAPI_KEY`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`) live only in Cloudflare Worker secrets—never in frontend code. Security audit logs hash client IPs with SHA-256 (`ip_hash`) instead of storing raw IP addresses.
- **What Could Have Happened Without It:** Any secret placed in frontend JavaScript would be visible to every visitor via browser DevTools, allowing anyone to abuse your API keys.

### 4.3 Disabled Production Source Maps & Clean Dependencies
- **What Was Added:** `vite.config.ts` keeps production source maps disabled (Vite default), so `.map` files are not published to `dist/`. Production dependencies were checked with `npm audit --omit=dev` and reported **0 vulnerabilities**.
- **What Could Have Happened Without It:** Public `.map` files would expose readable original source code, and outdated packages could introduce known security flaws.

---
