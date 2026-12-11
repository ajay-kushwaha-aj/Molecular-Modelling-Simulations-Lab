# Zero-to-100 Security Hardening Master Prompt (Cloudflare Pages + D1 Edition)

> **Purpose:** Harden the entire **MMS Lab** React frontend, Cloudflare Pages Functions backend (`/functions/**`), Cloudflare D1 SQLite database, and `/admin` CMS portal against **Brute-Force Logins, SQL Injection, XSS, CSRF, Malicious File Uploads, Clickjacking, and Bot Spam**—at **$0 cost** using edge-native Cloudflare security.
>
> **How to Use in Antigravity IDE (Hydrogen Model):**
> 1. Open your existing **MMS Lab** project in Antigravity IDE (after running the CMS build).
> 2. Copy everything inside the **"COPY THIS SECURITY PROMPT"** block below and paste it into Antigravity Hydrogen.
> 3. Hydrogen will audit and harden every API route, SQL query, login flow, image uploader, and HTTP header step-by-step.

## COPY THIS SECURITY PROMPT

````text
Act as a Principal Application Security Engineer (OWASP Top 10 & Cloudflare Edge Security Specialist). Your task is to perform a complete, end-to-end **Security Audit & Hardening** of our existing **Molecular Modelling & Simulations Lab (MMS Lab)** web application (React + Vite + TypeScript + Cloudflare Pages Functions + Cloudflare D1).

### NON-NEGOTIABLE SECURITY & COMPATIBILITY RULES
1. **100% Free & Edge-Native:** Use ONLY native Web Crypto API (`crypto.subtle`), standard Web APIs (`Request`, `Response`, `Headers`), and Cloudflare D1 SQLite. NEVER install or import Node-only packages (`bcryptjs`, `jsonwebtoken`, `helmet`, `express-rate-limit`, `fs`).
2. **Zero Breaking Changes:** Keep the public website (`/`), Light/Dark theme, 3D Molecular Stage, Admin Dashboard (`/admin`), and Automatic Local Preview Fallback working seamlessly.
3. **Zero Silent Failures or Weak Defaults:** Never expose raw SQL errors, stack traces, or environment secrets in API responses. Return clean, generic JSON errors (`{ error: "..." }`) to the client.

---

### EXECUTE STRICTLY PHASE-BY-PHASE (PHASES 1 TO 6)

#### PHASE 1: D1 Security Tables (Brute-Force Protection & Audit Log)
1. Create a new SQL migration file `migrations/0002_security_hardening.sql` with two tables:
   - `login_attempts`:
     ```sql
     CREATE TABLE IF NOT EXISTS login_attempts (
       ip_hash TEXT PRIMARY KEY,
       failed_count INTEGER NOT NULL DEFAULT 0,
       first_failed_at TEXT NOT NULL,
       locked_until TEXT
     );
     ```
   - `security_audit_logs`:
     ```sql
     CREATE TABLE IF NOT EXISTS security_audit_logs (
       id TEXT PRIMARY KEY,
       event_type TEXT NOT NULL,
       ip_hash TEXT NOT NULL,
       details TEXT,
       created_at TEXT DEFAULT CURRENT_TIMESTAMP
     );
     ```
2. Ensure all D1 queries across the entire `/functions/**` directory use **strict parameterized `.bind(...)` statements**. Audit every `.prepare(...)` call and eliminate any template string interpolation inside SQL queries to guarantee **100% SQL Injection immunity**.

#### PHASE 2: Central Edge Security Library (`functions/lib/security.ts`)
Create `functions/lib/security.ts` implementing these reusable security primitives:
1. **IP Hashing (`getClientIpHash(request, secret)`):**
   - Read `CF-Connecting-IP` (fallback to `X-Forwarded-For` or `'unknown'`).
   - Hash `ip + secret` with SHA-256 (`crypto.subtle.digest`) so raw user IPs are never stored in plain text.
2. **Constant-Time Secret Comparison (`timingSafeEqual(a, b)`):**
   - Hash both strings with SHA-256 and compare byte-by-byte using bitwise XOR (`diff |= hashA[i] ^ hashB[i]`) to prevent timing attacks on admin credentials.
3. **Brute-Force Rate Limiter (`checkLoginRateLimit` / `recordFailedLogin` / `clearLoginAttempts`):**
   - Max **5 failed login attempts** per IP within a **15-minute window**.
   - On the 5th failure, set `locked_until` to `now + 15 minutes` and return `429 Too Many Requests` with `Retry-After` header and message: `"Too many failed login attempts. Please try again in 15 minutes."`
   - Reset/delete the IP's row on successful login.
   - Add a **350ms constant delay** on failed logins to slow down automated credential stuffing.
4. **CSRF & Origin Guard (`verifySameOrigin(request)`):**
   - For every `POST`, `PUT`, `PATCH`, `DELETE` request, verify that the `Origin` (or `Referer`) header matches the request's own host (`new URL(request.url).origin`). Reject mismatched cross-site requests with `403 Forbidden`.
5. **Input Validation & XSS Sanitization (`sanitizeText`, `validateSafeUrl`, `validatePayload`):**
   - `sanitizeText(value, maxLength)`: Trim whitespace, strip `<script>`, `<iframe>`, `<object>`, `<embed>`, and inline event handlers (`on\w+=`), and enforce strict max character limits (e.g., Title <= 250 chars, Description <= 3000 chars).
   - `validateSafeUrl(url)`: Allow ONLY empty strings, relative `/api/media/...` paths, `https://`, or `http://`. Explicitly reject `javascript:`, `data:`, `vbscript:`, or `file:` URLs to prevent Stored XSS.
   - Whitelist allowed enum values for `category`, `status`, and `folder`.
6. **Binary Magic-Byte Image Validator (`validateImageUpload(mimeType, dataBase64)`):**
   - Strictly whitelist ONLY `image/jpeg`, `image/png`, and `image/webp`.
   - Explicitly REJECT `image/svg+xml` (prevents SVG script XSS) and all non-image types.
   - Decode the Base64 bytes and verify the **actual file magic bytes**:
     - JPEG: starts with `0xFF 0xD8 0xFF`
     - PNG: starts with `0x89 0x50 0x4E 0x47`
     - WebP: starts with `RIFF` (`0x52 0x49 0x46 0x46`) and `WEBP` at offset 8
   - Enforce a strict decoded size limit of **<= 600 KB** (return `413 Payload Too Large` if exceeded).

#### PHASE 3: Upgrade Authentication to `HttpOnly` Secure Cookies (XSS-Proof Sessions)
Upgrade `functions/lib/auth.ts`, `functions/api/auth/login.ts`, and create `functions/api/auth/logout.ts` & `functions/api/auth/me.ts`:
1. **HttpOnly Cookie Issuance (`POST /api/auth/login`):**
   - Enforce `checkLoginRateLimit` before checking password.
   - Check an optional honeypot field (`website_url`): if non-empty, immediately reject as bot spam (`400`) and log to `security_audit_logs`.
   - Validate `ADMIN_EMAIL` and `ADMIN_PASSWORD` using `timingSafeEqual`.
   - On success, sign a short-lived HMAC-SHA256 JWT (24-hour expiry, with `iat`, `exp`, `sub`) and set it in a cookie:
     `Set-Cookie: mms_admin_session=<token>; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`
     *(Note: omit `Secure` ONLY when `new URL(request.url).hostname === 'localhost'` or `'127.0.0.1'` so local Wrangler dev still works).*
   - Do NOT return the raw JWT in the JSON body for storage in `localStorage`—return only `{ authenticated: true, user: { email } }`.
2. **Session Verification (`requireAdmin(request, env)`):**
   - Read and verify the `mms_admin_session` cookie using `verifyJwt`.
   - Also run `verifySameOrigin(request)` on all `POST`, `PUT`, `DELETE` routes.
3. **Logout (`POST /api/auth/logout`):**
   - Clear the cookie immediately (`Max-Age=0; HttpOnly; SameSite=Strict; Path=/`).
4. **Session Check (`GET /api/auth/me`):**
   - Return `{ authenticated: true, user: { email } }` if cookie is valid, or `{ authenticated: false }` (`401`).
5. **Frontend Auth Update (`src/services/cmsService.ts` & `src/context/AuthContext.tsx`):**
   - Send `credentials: 'include'` on all `/api/**` fetch calls in Cloudflare Mode.
   - Never store production auth tokens in `localStorage` or `sessionStorage`.
   - Keep the existing **Local Preview Mode** fallback working seamlessly when `/api/health` is unavailable.

#### PHASE 4: Harden All API Routes & Edge Middleware (`functions/_middleware.ts`)
1. Create `functions/_middleware.ts` that wraps every request to:
   - Enforce a global request body size cap (`Content-Length > 1_500_000` -> `413 Payload Too Large`).
   - Attach strict security headers to every API response:
     - `X-Content-Type-Options: nosniff`
     - `X-Frame-Options: DENY`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Cache-Control: no-store` for `/api/auth/*` and all admin write responses.
   - Catch any unhandled exceptions globally and return `{ error: "Internal server error" }` (`500`) without leaking stack traces or DB internals.
2. Harden `functions/api/upload.ts` and `functions/api/media/[id].ts`:
   - In `upload.ts`: Require admin auth + Same-Origin + `validateImageUpload` (magic bytes + 600KB cap).
   - In `media/[id].ts`: Validate `id` format (UUID regex only), set `Content-Type` from DB, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, and `Cache-Control: public, max-age=31536000, immutable`.
3. Audit and harden every CRUD endpoint (`announcements`, `team`, `publications`, `projects`, `activities`, `settings`, `seed`):
   - Every `POST`, `PUT`, `DELETE` MUST call `requireAdmin(request, env)` + `verifySameOrigin(request)`.
   - Sanitize all text fields via `sanitizeText(...)` and validate all URLs (`doi_url`, `link_url`, `photo_url`, `image_url`, `scholar_url`) via `validateSafeUrl(...)` before inserting/updating D1.

#### PHASE 5: Frontend Security Headers (`public/_headers`) & Login Hardening
1. Create `public/_headers` (Cloudflare Pages native static header config) applying to `/*`:
   ```text
   /*
     Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
     X-Frame-Options: DENY
     X-Content-Type-Options: nosniff
     Referrer-Policy: strict-origin-when-cross-origin
     Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
     Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none';
   ```
2. Harden `AdminLoginPage.tsx`:
   - Add a hidden bot-trap honeypot input (`name="website_url"`, `tabIndex={-1}`, `autoComplete="off"`, `aria-hidden="true"`, visually hidden via CSS `sr-only`).
   - Display clear, calm rate-limit countdown feedback if the server returns `429 Too Many Requests`.
   - Disable the submit button while a login request is in-flight to prevent accidental double-submits.
3. Audit all React components in `src/` to verify:
   - Zero occurrences of `dangerouslySetInnerHTML`, `eval(`, or `new Function(`.
   - Every external link (`target="_blank"`) includes `rel="noopener noreferrer"`.

#### PHASE 6: Final Security Verification Gate
Before concluding, run and verify all of the following:
1. Run `npx tsc --noEmit` across both `src/` and `functions/` and fix all TypeScript errors.
2. Run `npm run build` and verify a clean production bundle.
3. Confirm in your final summary:
   - Every SQL query uses parameterized `.bind(...)` (Zero SQL injection paths).
   - Brute-force login lockout (5 attempts -> 15 min lock) + honeypot are active.
   - Auth uses `HttpOnly; SameSite=Strict` cookies + CSRF Origin verification.
   - Image uploads verify binary magic bytes and block SVG/scripts.
   - `public/_headers` and `functions/_middleware.ts` enforce HSTS, CSP, `X-Frame-Options: DENY`, and `nosniff`.

Begin with Phase 1 now and execute cleanly through Phase 6.
````