# Zero-to-100 Master Prompt: MMS Lab CMS & Admin Portal — Cloudflare Pages + D1 (SQLite) Edition (For Antigravity Hydrogen)

> **Why Cloudflare?** 100% Free ($0/month), **Never pauses on inactivity**, True **SQL Relational Database (Cloudflare D1)**, **Zero Credit Card required** (images stored compressed in D1 `media_assets` + served via Edge CDN caching), and Frontend + Backend API hosted together on **Cloudflare Pages**.
>
> **How to Use in Antigravity IDE (Hydrogen Model):**
> 1. Open your existing **MMS Lab** React project in Antigravity IDE.
> 2. Copy everything inside the **"COPY THIS MASTER PROMPT"** block below and paste it directly into Antigravity Hydrogen.
> 3. Hydrogen will build the complete **Cloudflare D1 SQL Schema**, **Cloudflare Pages Functions API (`/functions/api/...`)**, **Web Crypto JWT Auth**, **Admin Portal (`/admin`)**, and **Automatic LocalStorage Fallback** step-by-step.

## COPY THIS MASTER PROMPT

````text
Act as a Senior Full-Stack React, TypeScript & Cloudflare Edge Engineer. Your task is to upgrade the existing **Molecular Modelling & Simulations Lab (MMS Lab)** React + Vite + TypeScript + Tailwind CSS website by adding a complete, zero-maintenance, $0-cost **Content Management System (CMS) & Admin Portal** powered by **Cloudflare Pages + Cloudflare Pages Functions + Cloudflare D1 (SQLite Relational Database)**.

The Principal Investigator (Dr. Moumita Saharay) must be able to log in at `/admin` and manage 100% of the website's content (Notifications/Announcements, Team Members with Photo Uploads, Research Publications, Funded Projects, Lab Activities/Events with Photo Uploads, and Lab Contact/PI Settings) with instant live updates on the public website.

### CRITICAL ENGINEERING RULES (Follow Strictly)
1. **Zero Breaking Changes:** Preserve our existing design system (`#E8F6FF` Light Mode / `#06131F` Dark Mode, `#0C4A6E` Primary, `#0284C7` Secondary, `#0D9488` Tertiary, `Space Grotesk` + `Inter` + `IBM Plex Mono`), our custom `LabLogo.tsx`, our 3D Three.js Molecular Stage, and all verified CV data in `src/data/labData.ts`.
2. **Edge-Native Cloudflare Runtime (Zero Node-Only Packages):**
   - Inside `/functions/**`, NEVER import Node-only libraries like `jsonwebtoken`, `bcryptjs`, or `fs`.
   - Use **native Web Crypto API (`crypto.subtle`)** to sign and verify stateless HMAC-SHA256 JWT tokens for admin authentication.
   - Store uploaded images (compressed client-side to max 800px JPEG/WebP ~80-150KB) directly inside a relational `media_assets` table in **Cloudflare D1** and serve them from `GET /api/media/[id]` with `Cache-Control: public, max-age=31536000, immutable` (so zero credit card / no R2 billing setup is required!).
3. **Dual-Mode Seamless Operation (Cloudflare D1 Edge API + Automatic LocalStorage Fallback):**
   - Build a clean frontend service layer (`src/services/cmsService.ts`) that checks `GET /api/health` on boot.
   - **Cloudflare Edge Mode (Production / `wrangler pages dev`):** Uses `/api/auth/login`, `/api/content`, `/api/announcements`, `/api/team`, `/api/publications`, `/api/projects`, `/api/activities`, `/api/settings`, `/api/upload`, and `/api/seed` backed by Cloudflare D1.
   - **Instant Local Preview Mode (when running plain `npm run dev` without Wrangler):** Automatically falls back to `localStorage` pre-seeded with `src/data/labData.ts`, uses built-in demo credentials (`admin@mmslab.uohyd.ac.in` / `MMSLab@2026`), and stores compressed Base64 images so everything works immediately out of the box with zero crashes.
4. **No Placeholders or `TODO`s:** Write complete, production-ready code for every API route, SQL table, React component, form, and modal.

---

### EXECUTE STRICTLY PHASE-BY-PHASE (PHASES 1 TO 6)

#### PHASE 1: Dependencies, Wrangler Config & Cloudflare D1 Relational Schema
1. Install `react-router-dom` (and `@cloudflare/workers-types` as a devDependency for strict TypeScript types in `/functions`):
   ```bash
   npm install react-router-dom
   npm install -D @cloudflare/workers-types
   ```
2. Create `wrangler.toml` in the project root:
   ```toml
   name = "mms-lab-uoh"
   compatibility_date = "2026-01-01"
   pages_build_output_dir = "dist"

   [[d1_databases]]
   binding = "DB"
   database_name = "mms_lab_db"
   database_id = "REPLACE_WITH_YOUR_D1_DATABASE_ID"
   ```
3. Create `.dev.vars.example` in the project root (used locally by Wrangler and set as Environment Variables in Cloudflare Pages Dashboard):
   ```env
   ADMIN_EMAIL=moumitasaharay@uohyd.ac.in
   ADMIN_PASSWORD=ChangeThisStrongPassword!
   JWT_SECRET=replace-with-a-random-32-char-secret-string
   ```
4. Create `migrations/0001_initial_schema.sql` with clean SQLite relational tables for Cloudflare D1:
   - `announcements` (`id TEXT PRIMARY KEY`, `title TEXT NOT NULL`, `message TEXT NOT NULL`, `category TEXT NOT NULL`, `link_url TEXT`, `is_active INTEGER DEFAULT 1`, `is_pinned INTEGER DEFAULT 0`, `created_at TEXT DEFAULT CURRENT_TIMESTAMP`)
   - `team_members` (`id TEXT PRIMARY KEY`, `name TEXT NOT NULL`, `role TEXT NOT NULL`, `category TEXT NOT NULL`, `research_topic TEXT NOT NULL`, `email TEXT`, `photo_url TEXT`, `joined_year TEXT`, `is_alumni INTEGER DEFAULT 0`, `display_order INTEGER DEFAULT 0`, `created_at TEXT DEFAULT CURRENT_TIMESTAMP`)
   - `publications` (`id TEXT PRIMARY KEY`, `title TEXT NOT NULL`, `authors TEXT NOT NULL`, `journal TEXT NOT NULL`, `year INTEGER NOT NULL`, `impact_factor TEXT`, `subject_area TEXT NOT NULL`, `category TEXT NOT NULL`, `doi_url TEXT`, `created_at TEXT DEFAULT CURRENT_TIMESTAMP`)
   - `projects` (`id TEXT PRIMARY KEY`, `title TEXT NOT NULL`, `sponsor TEXT NOT NULL`, `amount TEXT NOT NULL`, `duration TEXT NOT NULL`, `role TEXT NOT NULL`, `status TEXT NOT NULL`, `created_at TEXT DEFAULT CURRENT_TIMESTAMP`)
   - `activities` (`id TEXT PRIMARY KEY`, `title TEXT NOT NULL`, `description TEXT NOT NULL`, `activity_date TEXT NOT NULL`, `category TEXT NOT NULL`, `image_url TEXT`, `created_at TEXT DEFAULT CURRENT_TIMESTAMP`)
   - `lab_settings` (`id INTEGER PRIMARY KEY CHECK (id = 1)`, `lab_name TEXT NOT NULL`, `pi_name TEXT NOT NULL`, `pi_designation TEXT NOT NULL`, `department TEXT NOT NULL`, `institution TEXT NOT NULL`, `email TEXT NOT NULL`, `phone TEXT NOT NULL`, `office_lab TEXT NOT NULL`, `scholar_url TEXT NOT NULL`, `hero_subtitle TEXT NOT NULL`, `updated_at TEXT DEFAULT CURRENT_TIMESTAMP`)
   - `media_assets` (`id TEXT PRIMARY KEY`, `folder TEXT NOT NULL`, `mime_type TEXT NOT NULL`, `data_base64 TEXT NOT NULL`, `size_bytes INTEGER NOT NULL`, `created_at TEXT DEFAULT CURRENT_TIMESTAMP`)

#### PHASE 2: Cloudflare Pages Functions API (`/functions/api/**`)
Create a clean, typed Edge API inside `/functions/`:
1. `functions/lib/auth.ts`:
   - Define `Env` interface (`DB: D1Database`, `ADMIN_EMAIL: string`, `ADMIN_PASSWORD: string`, `JWT_SECRET: string`).
   - Implement `signJwt(payload, secret)` and `verifyJwt(token, secret)` using native `crypto.subtle` (HMAC-SHA256, Base64URL encoding, 7-day expiration).
   - Implement `requireAdmin(request, env)` helper that extracts `Authorization: Bearer <token>`, verifies it, and returns `401 Unauthorized` JSON response if invalid.
   - Implement `jsonResponse(data, status = 200)` helper with clean JSON headers.
2. `functions/api/health.ts`:
   - `GET`: Returns `{ ok: true, mode: 'cloudflare-d1', hasDb: Boolean(env.DB) }`.
3. `functions/api/auth/login.ts`:
   - `POST`: Validates `{ email, password }` against `env.ADMIN_EMAIL` and `env.ADMIN_PASSWORD` (constant-time comparison). On success returns `{ token, user: { email } }`; on failure returns `401`.
4. `functions/api/content.ts`:
   - `GET`: Single fast public endpoint that queries all 6 tables (`announcements`, `team_members`, `publications`, `projects`, `activities`, `lab_settings`) in parallel via `env.DB.batch([...])` and returns all website data in one round-trip.
5. CRUD Endpoints (all `POST`, `PUT`, `DELETE` protected by `requireAdmin`, `GET` public):
   - `functions/api/announcements.ts` & `functions/api/announcements/[id].ts`
   - `functions/api/team.ts` & `functions/api/team/[id].ts`
   - `functions/api/publications.ts` & `functions/api/publications/[id].ts`
   - `functions/api/projects.ts` & `functions/api/projects/[id].ts`
   - `functions/api/activities.ts` & `functions/api/activities/[id].ts`
   - `functions/api/settings.ts` (`GET`, `PUT` updating row `id = 1`)
6. Image Upload & Edge-Cached Serving (Zero Credit Card):
   - `functions/api/upload.ts`: Protected `POST` accepting JSON `{ folder: 'team' | 'activities', mimeType: string, dataBase64: string }` (max 1.5MB), generates a UUID `id`, inserts into `media_assets`, and returns `{ url: '/api/media/' + id }`.
   - `functions/api/media/[id].ts`: Public `GET` fetching `mime_type` and `data_base64` from `media_assets`, decoding Base64 into `Uint8Array`, and returning raw binary image `Response` with `Content-Type: mime_type` and `Cache-Control: public, max-age=31536000, immutable`.
7. `functions/api/seed.ts`:
   - Protected `POST` accepting the initial CV payload and inserting default `lab_settings`, `team_members`, `publications`, `projects`, and `announcements` only if tables are currently empty (using `INSERT OR IGNORE`).

#### PHASE 3: TypeScript Types, Dual-Mode CMS Service & Reactive Contexts
1. Create `src/types/cms.ts` defining strict TypeScript interfaces (`Announcement`, `TeamMember`, `PublicationItem`, `ProjectItem`, `LabActivity`, `LabSettings`).
2. Create `src/services/cmsService.ts`:
   - Detect backend availability once via `GET /api/health` (if `ok && hasDb`, use `'cloudflare'`, else `'local'`).
   - Implement unified async CRUD methods for all 6 entities + `uploadImage(file: File, folder)` (always compresses images client-side via HTML5 `<canvas>` to max `800px` width, JPEG 0.80 quality before uploading to `/api/upload` in Cloudflare Mode or returning Base64 in Local Mode).
   - Implement `authService`: `login(email, password)`, `logout()`, `getStoredSession()`.
   - Pre-seed Local Mode (and power the `"Seed Default CV Data to D1"` button in Admin Overview) with 100% verified data from `src/data/labData.ts` (Dr. Moumita Saharay's details, Shubhashree Barik, Aarti Kumari, all 5 CV publications, CSIR ₹26,00,000 & IoE ₹22,00,000 projects, plus 2 realistic lab notices such as *"CSIR Project (2025–2028) Active — Prospective PhD & Project Interns Welcome"*).
3. Create `src/context/LabContentContext.tsx` and `src/context/AuthContext.tsx` so any admin edit immediately updates the live website state without a hard refresh.

#### PHASE 4: Upgrade Public Website to Consume Live CMS Data
Update the existing public website components to read dynamically from `useLabContent()`:
1. **Live Notification Banner (`src/components/sections/AnnouncementBar.tsx`):**
   - Render cleanly right below the Navbar when at least one `isActive === true` announcement exists. Show pinned/latest notice with category badge, message, optional link, and a `"View All Notices"` modal.
2. **Dynamic Publications (`Publications.tsx`) & Funded Projects (`FundedProjects.tsx`):**
   - Read live from `useLabContent()`. Preserve category filters, Impact Factor badges, highlighted `M. Saharay`, and clickable DOI links.
3. **Dynamic Team Section (`TeamSection.tsx`):**
   - Preserve Dr. Moumita Saharay's PI Profile, Education, and Career Timeline.
   - Render dynamic team members filterable by category (`All`, `PhD Scholar`, `Postdoc`, `M.Sc. / Intern`, `Alumni`) with their uploaded **photo** (and clean initials avatar fallback), role, research topic, and email.
4. **New Lab Activities & Gallery Section (`src/components/sections/ActivitiesSection.tsx`):**
   - Add an ordered `06 / Lab Activities & Events` section before the Footer with photo cards, date badge (`IBM Plex Mono`), category tag, title, description, and click-to-zoom lightbox modal.
5. **Navbar & Footer Admin Entry:**
   - Add `Activities` anchor link to the Navbar.
   - Add a subtle `"Admin Portal"` link (with `Lock` icon from `lucide-react`) in the Footer bottom bar pointing to `/admin`.

#### PHASE 5: Routing, Admin Login (`/admin/login`) & Complete Admin Dashboard (`/admin`)
1. Wrap the app in `BrowserRouter` (`react-router-dom`) inside `src/App.tsx`:
   - `/` -> Public MMS Lab Website (keeping `Website | Design System` toggle and Light/Dark switcher intact).
   - `/admin/login` -> `AdminLoginPage.tsx` (matching `#E8F6FF` / `#06131F` tokens, `LabLogo`, Email/Password form, and local demo credentials pill when in Local Mode).
   - `/admin/*` -> Protected by `ProtectedRoute.tsx` -> `AdminLayout.tsx`.
2. Build `src/pages/admin/AdminLayout.tsx` with collapsible Left Sidebar + Top Bar showing mode badge (`Cloudflare D1 Edge` or `Local Preview Mode`), Light/Dark toggle, `"View Live Site ↗"`, and `"Logout"`.
3. Build all 7 functional management tabs:
   - **Overview (`OverviewTab.tsx`):** 5 KPI cards, Quick Action buttons (`+ Publish Notice`, `+ Add Member`, `+ Add Publication`, `+ Add Activity`), and `"Seed Default CV Data to Cloudflare D1"` button when in Cloudflare Mode.
   - **Notifications (`AnnouncementsManager.tsx`):** Full CRUD + one-click `Active / Hidden` and `Pin` toggles.
   - **Team & Students (`TeamManager.tsx`):** Full CRUD + search/category filter + **Drag-and-Drop / Click Photo Uploader** (`src/components/admin/ImageUploadField.tsx`) with live circular preview.
   - **Publications (`PublicationsManager.tsx`):** Full CRUD sorted by year with Impact Factor, Subject Area, Category, and DOI URL.
   - **Funded Projects (`ProjectsManager.tsx`):** Full CRUD for grants with Sponsor, Amount, Duration, Role, and Status (`Active` / `Completed`).
   - **Lab Activities (`ActivitiesManager.tsx`):** Full CRUD gallery grid with `ImageUploadField.tsx`, Event Title, Date, Category, and Description.
   - **Lab Settings (`SettingsManager.tsx`):** Edit Lab Name, PI Name, Designation, Department, Office/Lab Room, Email, Phone, Google Scholar URL, and Hero Subtitle.
4. **UX Polish:** Confirmation Dialog before every Delete, Toast notifications on Save/Delete, client-side validation, and loading states during API calls/image uploads.

#### PHASE 6: Final Verification Gate
Before concluding, run and verify all of the following:
1. Run `npx tsc --noEmit` across both `src/` and `functions/` and fix every TypeScript error.
2. Run `npm run build` and ensure the Vite production bundle compiles cleanly with zero errors.
3. Verify that:
   - `/` renders the complete public website with live Notification Bar, 3D Molecular Stage, Dynamic Team with photos, Dynamic Publications, Dynamic Projects, and Lab Activities Gallery.
   - `/admin` redirects unauthenticated users to `/admin/login`.
   - Logging in opens the Admin Dashboard where adding/editing/deleting items and uploading photos works seamlessly and immediately updates `/`.
4. Provide a concise summary of created files and exact 4-step instructions to deploy for $0 on Cloudflare Pages + D1.

Begin with Phase 1 now and execute cleanly through Phase 6.
````