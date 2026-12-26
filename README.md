# Molecular Modelling & Simulations Lab

Official web platform for the **Molecular Modelling & Simulations Lab (MMS Lab)**, Department of Systems & Computational Biology, University of Hyderabad.

Built as a fast, accessible, responsive React & TypeScript web application with an optional Cloudflare Workers + D1 CMS backend for managing publications, team profiles, announcements, funded grants, and laboratory activities.

---

## Overview

The platform presents the lab's computational research across three core pillars:

1. **Smart Materials** — Spider silk–based smart hydrogels and hierarchical protein mechanics.
2. **Bioenergy** — Enzyme–nanomaterial systems for sustainable plant biomass conversion.
3. **Biomimetic Materials** — Biomineralization mechanisms and calcium carbonate crystal growth.

---

## Key Features

### Public Website
- **Viewport-Adaptive Hero Section:** Fluid layout scaled across mobile, tablet, laptop, desktop, and ultrawide screens with a looping, muted, hover-controlled 1080p spider-silk simulation video and poster fallback.
- **Interactive 3D Molecular Explorer:** Live X-ray crystal structures fetched from RCSB PDB (`3LR2`, `1L2A`, `1GZ2`) rendered via `3Dmol.js` on the Research page.
- **Publications & Metrics:** Searchable/filterable publication archive, DOI & Google Scholar integration, abstract reader modal, and interactive citation visualizations.
- **Team & Alumni Profiles:** Dedicated profiles for faculty, Ph.D. scholars, M.Sc. students, and alumni with smooth modal views.
- **Live Notice Board:** Auto-scrolling announcement ticker supporting publication dates, expiry timestamps, `NEW` highlights, external links, and attached PDFs/images.
- **Contact & Opportunities:** Client-side enquiry composer with a webmail/email-client chooser (no backend submission required).
- **Accessibility & UX:** Light/dark theme support, keyboard navigation (arrow keys, drawer focus trap, video shortcuts), scroll-position restoration on Back/Forward, tactile click feedback, toast notifications, and `ErrorBoundary` recovery screens.

### Admin CMS *(Optional Cloudflare Backend)*
- **Passwordless Google Sign-In:** Cryptographically verified `RS256` Google ID tokens with server-side allowlist and `ADMIN` / `EDITOR` role permissions.
- **Content Management:** Create, edit, draft/publish, and restore revisions for publications, team members, notices, grants, activities, and media assets.
- **Undo Support:** Instant **Undo** actions in toast notifications for notice visibility toggles, `NEW` badge toggles, and deletions.
- **Scheduled Metrics Sync:** Automated daily Google Scholar sync via Cloudflare Cron Triggers.
- **Upload Safety:** Client- and server-side MIME/extension validation, magic-byte verification, automatic image compression, and strict size limits.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, React Router 7 |
| **Motion & Scroll** | Framer Motion, GSAP (`ScrollTrigger`), Lenis |
| **3D Visualization** | `3Dmol.js`, Three.js / React Three Fiber |
| **Icons** | Lucide React |
| **Backend (Optional)** | Cloudflare Workers, Cloudflare D1 (SQLite), optional Cloudflare R2 |
| **Security & Tooling** | Google OAuth 2.0 (JWKS), HttpOnly Cookies, CSP/HSTS, Dependabot |

---

## Architecture

```mermaid
flowchart LR
  Visitor["Website Visitor"] --> Assets["Cloudflare Workers Static Assets (React + Vite)"]
  Assets -->|"Static Fallback + Cache"| Data["Local Data / Browser Cache"]
  Assets -->|"GET /api/public/bootstrap (ETag)"| Worker["Cloudflare Worker API"]
  Admin["Authorized Lab Staff"] -->|"Google Sign-In (/admin)"| Worker
  Worker --> D1["Cloudflare D1 (SQLite)"]
  Worker --> R2["Cloudflare R2 (Optional Media)"]
  Worker --> RCSB["RCSB PDB (Client 3D Viewer)"]
```

---

## Project Structure

```text
.
├── .github/
│   └── dependabot.yml              # Weekly automated dependency update PRs
├── migrations/                     # D1 SQLite schema & seed migrations
├── public/                         # Static assets, poster, video, SEO files, _headers
├── src/
│   ├── components/
│   │   ├── admin/                  # CMS tabs, uploaders, drawers, toast & confirm dialogs
│   │   ├── common/                 # ErrorBoundary, HeroSilkVideo, Logo, SmoothScrollManager
│   │   ├── layout/                 # Navbar & Footer
│   │   ├── sections/               # Research pillars, methods, grants, gallery
│   │   └── three/                  # Interactive 3D PDB viewers
│   ├── context/                    # Theme, CMS data & Toast contexts
│   ├── data/                       # Verified static fallback dataset
│   ├── lib/                        # API client, error tracker & feature flags
│   ├── pages/                      # Public & Admin routes
│   └── utils/                      # Image compression & upload validation
├── worker/
│   └── src/
│       ├── handlers/               # Public, Admin CRUD & Scholar sync handlers
│       ├── auth.ts                 # Google JWKS & HttpOnly session management
│       ├── index.ts                # Router, health check, telemetry & Cron trigger
│       ├── security.ts             # CSRF, rate limiting, sanitization & headers
│       └── utils.ts                # CORS, DOI normalization, JSON parsing & audit helpers
├── SECURITY_AUDIT_REPORT.md        # Detailed plain-language security summary
├── vite.config.ts
└── wrangler.toml                   # Production & staging Worker configuration
```

---

## Getting Started

### Prerequisites
- **Node.js** `18+` and `npm`
- *(Optional, for backend development/deployment)* Cloudflare account & Wrangler CLI

### Installation & Local Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:5173`.

### Build & Typechecking

```bash
# Typecheck frontend and build production bundle
npm run build

# Preview production build locally
npm run preview

# Typecheck Cloudflare Worker code
npm run typecheck:worker

# Build staging bundle
npm run build:staging
```

---

## Environment Variables

Do **not** commit secrets, real credentials, or private keys to the repository.

### Frontend (`.env`)
| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the Cloudflare Worker API (optional; falls back to static data when unset). |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID for the admin sign-in screen. |
| `VITE_FF_HERO_VIDEO` | Optional feature flag (`true` / `false`) to toggle the hero video vs. static poster. |
| `VITE_FF_ERROR_TRACKING` | Optional feature flag (`true` / `false`) to enable lightweight client error telemetry. |
| `VITE_FF_PUBLIC_TOASTS` | Optional feature flag (`true` / `false`) to toggle public toast notifications. |
| `VITE_FF_SCHOLAR_SYNC` | Optional feature flag (`true` / `false`) for Google Scholar sync controls. |

### Cloudflare Worker Secrets (Set via `wrangler secret put`)
| Secret | Description |
| --- | --- |
| `SESSION_SECRET` | High-entropy random string used to sign HttpOnly session cookies. |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID used to verify `RS256` ID tokens server-side. |
| `SERPAPI_KEY` | Optional API key for scheduled Google Scholar metric synchronization. |
| `GOOGLE_SCHOLAR_AUTHOR_ID` | Optional Google Scholar author identifier for automated sync. |

---

## Deployment & Staging

### Production
Deploy the built frontend and Worker via Cloudflare Workers (Wrangler or connected Git integration):

```bash
npm run build
npx wrangler deploy
```

### Staging
An isolated `[env.staging]` configuration is included in `wrangler.toml`:

1. Create a separate staging D1 database (`npx wrangler d1 create <staging-db-name>`).
2. Uncomment and populate the `[[env.staging.d1_databases]]` block in `wrangler.toml`.
3. Apply migrations and configure staging secrets with `--env staging`.
4. Build and deploy:

```bash
npm run build:staging
npm run deploy:staging
```

### Health Check
Verify live Worker and database connectivity anytime at:

```text
GET /api/health
```

Returns HTTP `200` (`status: "ok"`) when the Worker and D1 database are healthy, or `503` (`status: "degraded"`) if the database probe fails.

---

## Security & Reliability

Key protections include:
- Google OAuth 2.0 `RS256` ID token verification and `HttpOnly`, `SameSite=Lax`, `Secure` session cookies.
- Role-based access control (`ADMIN` / `EDITOR`), login rate limiting, and audit logs with SHA-256 hashed IPs.
- Defense-in-depth CSRF protection (`Origin`/`Referer`, `Sec-Fetch-Site`, and `X-Requested-With: fetch`).
- Content Security Policy (CSP), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`.
- Strict client- and server-side input validation, parameterized SQL queries, and magic-byte upload checks (JPG/PNG/WebP/PDF; SVG disallowed).
- Weekly dependency update checks via `.github/dependabot.yml`.

For a plain-language breakdown of every protection, see [SECURITY_AUDIT_REPORT.md](./SECURITY_AUDIT_REPORT.md).

---

## License & Attribution

© Molecular Modelling & Simulations Lab, University of Hyderabad.  
All institutional names, research publications, and laboratory assets belong to their respective owners and the University of Hyderabad.
