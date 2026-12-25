# ECENTRAL 2.0 — Project Status & Architecture Reference

> **Last Verified Against Codebase:** December 25, 2026  
> **Scope:** Permanent technical reference documenting the verified state of the ECENTRAL 2.0 codebase. Update this document whenever significant architectural changes or milestones are completed.

---

## 1. Project Overview & Objectives

**ECENTRAL 2.0** is the official digital hub and student portal for the **Junior Institute of Electronics Engineers of the Philippines (JIECEP)** at Polytechnic University of the Philippines (note: campus naming between *PUP Manila Campus* and *PUP Maragondon Campus / Branch* is currently inconsistent across the codebase and must be standardized — see Section 7).

### Primary Objectives
1. Provide a fast, responsive, glassmorphic public web portal for Electronics Engineering students covering:
   - **Home:** Organization hero, announcements carousel, and featured social media posts (Facebook & Instagram).
   - **E-Library:** Curated engineering course modules organized by year level, semester, and subject, backed by Google Drive folder links.
   - **TransparEnCE:** Public accomplishment and financial liquidation reports with certified signatories and downloadable PDFs.
   - **ECE-Share:** Laboratory equipment & component lending inventory, active custodian schedule, and borrowing requisition workflow.
   - **Safe SpaECE:** Student welfare channels (Google Form, NGL anonymous venting, Facebook page, Discord lounge) and a moderated community encouragement wall.
   - **About Us:** Organization identity, mission/vision, executive officers, committee roster, and official contact channels.
2. Provide an integrated, role-protected **Admin CMS Portal** (`/#admin`) so authorized JIECEP officers can publish and manage website content without editing source code.
3. Operate cleanly within **free-tier cloud constraints** (Supabase Free Tier: 500 MB PostgreSQL, 1 GB Storage, 2 GB/month egress; Google Drive for heavy educational files; static/serverless frontend hosting such as Vercel).

---

## 2. Current Technology Stack & Architecture

### Dependencies (`package.json`)
| Category | Package | Version | Purpose |
|---|---|---|---|
| UI Framework | `react`, `react-dom` | `^19.3.1` | Single-Page Application (SPA) with hash routing |
| Language | `typescript` | `~6.0.3` | Static typing (`tsconfig.app.json`, `tsconfig.node.json`) |
| Build / Dev Server | `vite`, `@vitejs/plugin-react` | `^8.3.4`, `^6.1.2` | Bundling, HMR, and dev/preview API middleware |
| Icons | `lucide-react` | `^1.61.0` | UI iconography across public and admin views |
| Cloud BaaS | `@supabase/supabase-js` | `^2.109.0` | PostgreSQL client, Auth (OAuth), and Media Storage |
| Linting | `oxlint` | `^1.88.0` | Fast static linter (`.oxlintrc.json`) |
| Styling | Vanilla CSS | — | Custom dark (`#041566`) / light (`#1b88c5`) glassmorphism tokens |
| Automated Testing | `vitest`, `jsdom` | `^4.1.12`, `^29.1.1` | Automated unit test suite (`npm test`, 22 tests across 4 files) |

### Architecture Summary (Consolidated Vercel + Supabase SPA — Phase 1 Complete)
Legacy local Express/Vite middleware (`server/`) and `AdminModal.tsx` have been retired. The application is now a unified **Vercel Static SPA + Supabase + Google Drive API v3** architecture:

```text
Public Pages & Admin Portal (src/) — Deployed on Vercel (vercel.json SPA rewrite + security headers)
        │
        ▼
src/services/api.ts (Supabase-only API facade + 5-min sessionStorage cache)
        ├──► Production Backend: Supabase Client (src/lib/supabase.ts)
        │      • Active when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured
        │      • Direct browser queries to PostgreSQL (13 RLS-protected tables)
        │      • Officer Email + Password auth via supabase.auth.signInWithPassword (public signups disabled) + admin_users allowlist check
        │      • Compressed WebP & PDF uploads to 'ecentral-media' Storage (no Base64 fallback)
        │      • Direct browser calls to Google Drive API v3 (src/services/googleDriveService.ts)
        │
        └──► Read-Only Fallback (when Supabase env vars are unconfigured):
               • Static seed arrays in src/data/*.ts for public read preview
               • All admin mutations fail explicitly via requireSupabase() (zero silent no-ops)
```

---

## 3. Existing Project Structure & Key Files

```text
ECENTRAL2.0/
├── DesignContext/                       # Design mockups (6 tabs), logos, and this documentation
│   ├── README.md                        # Project status & architecture reference (this file)
│   └── DEVELOPMENT_ROADMAP.md           # Phased implementation roadmap & checklists
├── public/                              # Static assets (LogoJIECEP.png, JIECEPGraduationCapLogo.png, unused starter SVGs)
├── server/                              # Legacy local dev API server (JSON file persistence)
│   ├── apiRouter.ts                     # HTTP router for /api/* (Announcements, Features, Library, Auth, Metrics)
│   ├── auth.ts                          # Allowlist checks, Google token verify, Bearer session validation
│   ├── googleDrive.ts                   # Server-side Drive folder ID extraction & v3 API client (duplicated in src/)
│   ├── index.js                         # BROKEN production HTTP server (imports missing ./apiRouter.js)
│   ├── socialMedia.ts                   # FB/IG URL validator & post ID/embed extractor (currently bypassed by frontend)
│   ├── storage.ts                       # Atomic JSON file storage manager
│   ├── types.ts                         # Server-side data models
│   ├── vitePluginApi.ts                 # Vite middleware mounting handleApiRequest on /api/*
│   └── data/ecentral-db.json            # Local JSON DB (contains test record + session token; NOT gitignored)
├── supabase/
│   └── migrations/
│       ├── 20261115_init_ecentral_cms.sql      # 13 PostgreSQL tables, RLS policies, helper functions, initial seed
│       └── 20261115_optimize_free_tier.sql     # Composite indexes, 200-row log pruning trigger, 'ecentral-media' bucket
├── src/
│   ├── App.tsx                          # Root component: hash routing, 11 parallel public fetches, modals, AdminPortal
│   ├── App.css                          # Global scroll & layout shell
│   ├── index.css                        # 4,345-line public design system (imports styles/admin.css)
│   ├── main.tsx                         # React root entry
│   ├── types.ts                         # Shared frontend TypeScript interfaces
│   ├── lib/
│   │   └── supabase.ts                  # Supabase client, Google OAuth helper (unused), Canvas WebP compressor, uploadMedia()
│   ├── services/
│   │   ├── api.ts                       # 2,212-line monolithic API facade (Supabase / local /api / mock fallbacks)
│   │   └── googleDriveService.ts        # Browser-side Drive v3 API client + simulated fallback
│   ├── styles/
│   │   └── admin.css                    # 2,901-line admin stylesheet (missing styles for 7 newer admin modules & embeds)
│   ├── data/                            # Static seed/fallback files
│   │   ├── aboutData.ts                 # Org profile & 16 placeholder officers named "NAME"
│   │   ├── eceShareData.ts              # 18 sample lab items & 1 duty officer
│   │   ├── libraryData.ts               # Sample lessons across 4 year levels
│   │   ├── mockData.ts                  # 4 sample announcements & 4 sample features
│   │   ├── safeSpaceData.ts             # 3 channels & 3 sample encouragement vents
│   │   └── transparencyData.ts          # 6 accomplishment & 6 financial sample reports
│   └── components/
│       ├── Header.tsx, Navbar.tsx, Hero.tsx, LandscapeThumbnail.tsx
│       ├── Announcements.tsx, Features.tsx, SectionModal.tsx, SocialEmbedView.tsx
│       ├── LibraryPage.tsx, LessonModal.tsx
│       ├── TransparencyPage.tsx, TransparencyReportModal.tsx
│       ├── EceSharePage.tsx, EceShareModal.tsx
│       ├── SafeSpacePage.tsx, SafeSpaceModal.tsx
│       ├── AboutPage.tsx, SearchModal.tsx
│       ├── AdminModal.tsx               # DEAD CODE: Legacy modal with hardcoded passcodes ("admin2026", "jiecep")
│       └── admin/
│           ├── AdminPortal.tsx          # Main CMS shell & 11-tab controller (956 lines)
│           ├── AdminAuthView.tsx        # Sign-in UI (GSI + Dev login; does NOT call Supabase signInWithGoogle)
│           ├── AdminDashboardOverview.tsx
│           ├── AdminAnnouncementsManager.tsx
│           ├── AdminFeaturedPostsManager.tsx
│           ├── AdminLibraryManager.tsx
│           ├── AdminTransparencyManager.tsx
│           ├── AdminEceShareManager.tsx
│           ├── AdminSafeSpaceManager.tsx
│           ├── AdminAboutManager.tsx
│           ├── AdminSettingsManager.tsx
│           ├── AdminUsersManager.tsx
│           ├── AdminActivityLogsView.tsx
│           └── AdminPlaceholders.tsx    # DEAD CODE: Unused placeholder component
├── .env                                 # Local dev env (NOT in .gitignore; missing Supabase/OAuth/Drive keys)
├── .env.example                         # Template for Supabase, Google OAuth, Allowlist, and Google Drive API
├── .gitignore                           # Ignores dist & *.local, but omits .env and server/data/*.json
├── .oxlintrc.json                       # Oxlint configuration
├── index.html                           # Entry HTML & Google Fonts
├── package.json                         # Scripts: dev, build, lint, preview, serve
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
└── vite.config.ts                       # React plugin + local ecentralApiPlugin
```

---

## 4. Module & Feature Implementation Status

### Classification Legend
- **Completed:** Fully implemented and functional within its current scope.
- **Partial:** UI and/or partial logic exists, but core functionality, persistence, styling, or integration is broken or incomplete.
- **Not Implemented / Non-Functional:** Expected capability is absent or fails at runtime.
- **Needs Verification:** Code exists, but cannot be verified without external cloud credentials or live runtime testing.

| Area / Module | Status | Verified Actual Functionality | Key Gaps / Limitations |
|---|---|---|---|
| **Public Shell, Theme & Routing** | **Completed** | Dark/Light theme (`localStorage`), responsive PC dock/drawer + mobile bottom dock/sheet, hash routing (`#home`..`#about`, `#admin`), global alert banner. | `Header.tsx` ignores `siteSettings.logoUrl`/`siteName`; campus branding inconsistent. |
| **Announcements (Public & Admin)** | **Completed** | Carousel, detail modal, full CRUD, draft/published toggle, preview, delete confirmation. Persists via local API (`server/`) and maps to Supabase table. | No file upload control in `AdminAnnouncementsManager` (URL only); `ecentral-db.json` has leftover `"TEST"` record. |
| **Featured Social Posts (Public & Admin)** | **Partial** | Carousel cards, `SocialEmbedView` iframe + fallback card, CRUD UI, reorder UI. | `parseSocialMediaUrl()` in `src/services/api.ts` is a broken stub (always valid, no `postId` extraction → breaks Instagram embeds); reorder sends `PATCH` while local server expects `PUT`; `SocialEmbedView` has zero CSS rules. |
| **E-Library & Google Drive (Public & Admin)** | **Partial** | Year/semester/subject UI, Drive file list in `LessonModal`, Drive folder validation/sync UI. | **Contract bug:** `AdminLibraryManager` sends `originalUrl`, `registerLibraryFolder()` reads `folderUrl` (`undefined`); Sync button does not refresh parent state; missing Drive key silently generates fake mock files marked as valid. |
| **TransparEnCE (Public & Admin)** | **Partial** | Public carousels + detail modal; Admin CRUD + PDF upload UI. | `TransparencyReportModal` download button is a fake `setTimeout` ignoring `report.pdfUrl`; Admin view lacks core CSS; no local `/api` routes; `onSelectPreview` prop not wired. |
| **ECE-Share (Public & Admin)** | **Partial** | Public inventory grid, category/search filter, duty officer card; Admin inventory CRUD + inline duty officer editor. | `EceShareModal` borrow form is a fake `setTimeout` + `alert` with hardcoded 2026-11 dates; `EceSharePage` labels `'maintenance'` as `'BORROWED'`; Admin view lacks core CSS; `dutyData` state doesn't sync on async prop load; no local `/api` routes. |
| **Safe SpaECE (Public & Admin)** | **Partial** | Public channels, Discord CTA, community wall; Admin channel/Discord editor + vent moderation UI. | `SafeSpaceModal` concern & vent forms are fake `setTimeout` + `alert` (never call `createSafeSpaceVent()`); Admin view lacks core CSS; `currentDiscordUrl` state doesn't sync; no local `/api` routes; `admin_editor` blocked from updating `discord_url` by `site_settings` RLS. |
| **About Us & Officers (Public & Admin)** | **Partial** | Public mission/vision, officer/committee carousels, contact pills; Admin Mission/Vision, Officers CRUD, Contacts editor. | `App.tsx` never passes `contacts` prop to `AboutPage`; Admin view lacks core CSS; `orgData`/`contactData` states don't sync; seed has 16 `"NAME"` placeholders; `admin_editor` blocked from updating contacts in `site_settings` by RLS. |
| **Website Settings (Admin)** | **Partial** | Admin form for banner, branding, footer, and external Google Form/NGL URLs. | Lacks core CSS; `formData` doesn't sync with async `settings` prop; most settings (`logoUrl`, `siteName`, `footerText`, `returnFormUrl`, `safeSpaceFormUrl`, `nglUrl`) are not wired to public UI; no local `/api` routes. |
| **Officer Access Control (`AdminUsersManager`)** | **Partial** | Super Admin UI to invite, change roles, toggle active, and revoke officers. | Lacks core CSS; no delete confirmation dialog; no local `/api` routes (silent no-op without Supabase). |
| **Activity Logs (`AdminActivityLogsView`)** | **Partial** | Filterable audit log table UI and Supabase insert/prune trigger. | Lacks core CSS; no local `/api/admin/logs` route (falls back to 2 hardcoded sample entries). |
| **Universal Search (`SearchModal`)** | **Partial** | Modal searching across 5 content categories. | Searches live state for Announcements/Features only; Library, Transparency, and ECE-Share search hardcoded `INITIAL_*` mock arrays. |
| **Authentication & Session Security** | **Partial (Critical Bugs)** | Allowlist-based admin auth design + Supabase RLS functions (`is_admin`, `is_super_admin`). | Supabase `signInWithGoogle()` is never called; local `verifyGoogleToken()` accepts unverified forged JWTs; `/api/auth/dev-login` open in all environments; `loginDevOfficer()` and `checkSession()` have client-side auth bypasses. |
| **Supabase Database & Storage Migrations** | **Needs Verification** | 13 tables, indexes, RLS policies, 200-log prune trigger, `ecentral-media` bucket SQL authored. | No Supabase credentials in `.env`; migrations have not been verified on a live Supabase project. |
| **Standalone Production Server (`server/index.js`)** | **Not Implemented / Broken** | Node HTTP server file exists for `npm run serve`. | Crashes on startup because `./apiRouter.js` does not exist (`server/*.ts` is never compiled). |

---

## 5. Backend, Database, APIs & External Integrations

### Supabase PostgreSQL Schema (`supabase/migrations/`)
13 tables defined with Row Level Security (RLS) enabled on all tables:
1. `admin_users` (allowlist + `super_admin` / `admin_editor` roles + `is_active`)
2. `announcements`
3. `featured_posts`
4. `library_folders` (stores folder references + `files JSONB`, never binary files)
5. `transparency_records`
6. `eceshare_items`
7. `eceshare_duty_officers`
8. `safe_space_channels`
9. `safe_space_vents`
10. `organization_info`
11. `officers`
12. `site_settings`
13. `activity_logs` (auto-pruned to latest 200 rows via `trigger_prune_activity_logs`)

Storage bucket: `ecentral-media` (public read, 5 MB file limit, images + PDF MIME types).

### Local Dev API (`server/apiRouter.ts`)
Implemented routes only cover:
- `GET /api/health`, `GET /api/auth/config`, `POST /api/auth/google`, `POST /api/auth/dev-login`, `GET /api/auth/session`, `POST /api/auth/logout`
- `GET /api/announcements`, `GET /api/announcements/:id`, `GET /api/features`, `GET /api/library/folders`
- Protected admin CRUD: `/api/admin/metrics`, `/api/admin/announcements*`, `/api/admin/features*` (`PUT /reorder`), `/api/admin/library/*`, `POST /api/admin/reset-defaults`
- **Missing routes called by `src/services/api.ts`:** `/api/transparency`, `/api/admin/transparency*`, `/api/eceshare`, `/api/admin/eceshare*`, `/api/admin/logs`.

### External Integrations
- **Google OAuth:** Intended via Supabase Auth (`src/lib/supabase.ts`) or Google Identity Services (`AdminAuthView.tsx`), currently broken/miswired between the two modes.
- **Google Drive REST API v3:** Implemented twice (`server/googleDrive.ts` and `src/services/googleDriveService.ts`). Requires `VITE_GOOGLE_DRIVE_API_KEY` (or server key) and Drive folders shared as *"Anyone with the link can view"*. Currently unconfigured; falls back silently to simulated mock files.
- **Facebook / Instagram Embeds:** Rendered via official iframe URLs in `SocialEmbedView.tsx` with fallback card. Broken for newly added Instagram posts due to `parseSocialMediaUrl()` regression in `src/services/api.ts`.

---

## 6. Known Bugs, Technical Debt & Security Concerns

### Critical Security Concerns
1. **Unverified JWT Fallback** (`server/auth.ts:73-91`): Accepts forged 3-segment Base64 JWTs without verifying signature, `aud`, `iss`, or `exp`.
2. **Always-On Dev Login** (`server/apiRouter.ts:198-233`): `POST /api/auth/dev-login` is exposed with no `NODE_ENV` guard; allowlisted emails are visible in frontend source.
3. **Client-Side Auth Bypasses** (`src/services/api.ts:209-231`, `285-289`): `loginDevOfficer()` fabricates tokens for any email in Supabase mode; `checkSession()` treats `localStorage` as authenticated on network/401 errors.
4. **Permissive Supabase Storage RLS** (`20261115_optimize_free_tier.sql:130-135`): Any authenticated user (`auth.role() = 'authenticated'`) can upload to `ecentral-media` rather than restricting to `public.is_admin()`.
5. **Unmoderated Public Vent Inserts** (`20261115_init_ecentral_cms.sql:195`, `409-411`): Public `INSERT` with `WITH CHECK (true)` + default `status = 'published'` allows unauthenticated spam directly on the public wall.
6. **Untracked Secrets / Session Risk** (`.gitignore`): `.env` and `server/data/ecentral-db.json` (which stores session tokens) are not in `.gitignore`.
7. **Wildcard CORS & No Rate Limiting** (`server/apiRouter.ts:74`): `Access-Control-Allow-Origin: *` on admin endpoints; no rate limits or CSRF protection.

### Critical Functional Bugs
1. **Supabase Google OAuth Never Invoked** (`AdminAuthView.tsx` vs `src/lib/supabase.ts`).
2. **E-Library Registration Payload Mismatch** (`AdminLibraryManager.tsx` passes `originalUrl`, `api.ts:registerLibraryFolder` expects `folderUrl`).
3. **Missing CSS for 7 Admin Modules & `SocialEmbedView`** (`src/styles/admin.css` lacks ~25+ class definitions used by the expanded admin managers and embed view).
4. **Broken `npm run serve`** (`server/index.js` imports non-existent `./apiRouter.js`).
5. **Silent Write Failures Without Supabase** (`api.ts` returns no-op / swallows 404s while UI displays success toasts).
6. **Broken `parseSocialMediaUrl()` & `PATCH` vs `PUT` Reorder Mismatch** (`api.ts:508`, `679`).
7. **Fake Public Modals** (`TransparencyReportModal`, `EceShareModal`, `SafeSpaceModal` use `setTimeout` instead of real downloads/writes).
8. **Base64 Data URL DB Bloat** (`src/lib/supabase.ts:167-214` falls back to storing Base64 file strings in DB columns on storage errors).
9. **Stale Admin Form State** (`AdminSettingsManager`, `AdminAboutManager`, `AdminEceShareManager`, `AdminSafeSpaceManager` do not re-sync `useState` when async props arrive).
10. **Disconnected Public Props & Search** (`App.tsx` omits `contacts` on `AboutPage`; `SearchModal` searches static mock arrays; `AdminLibraryManager` sync does not refresh parent state).

### Technical Debt
- Monolithic files: `src/services/api.ts` (2,212 lines), `src/components/admin/AdminPortal.tsx` (956 lines), `src/index.css` (4,345 lines), `src/styles/admin.css` (2,901 lines).
- Dead code: `src/components/AdminModal.tsx` (contains hardcoded demo passcodes), `src/components/admin/AdminPlaceholders.tsx`, duplicated Drive logic (`server/googleDrive.ts` vs `src/services/googleDriveService.ts`).
- Zero code-splitting: Full Admin Portal and `@supabase/supabase-js` ship inside the main public JS bundle.
- `dist/` tracked in git (`dist/index.html` modified in working tree).
- 2 Oxlint warnings (`react/set-state-in-effect`) in `src/App.tsx:195` and `src/components/admin/AdminPortal.tsx:273`.

---

## 7. Current Development Status & Static Verification

- **Phase 1 (Foundation & Stabilization):** **Completed & verified live** (Vercel + Supabase Email/Password Auth + `admin_users` allowlist + hardened RLS + table `GRANT`s).
- **Phase 2 (Core Functionality):** **Core tasks completed** (`parseSocialMediaUrl()` restored, Google Drive silent mock fallback removed & subfolder support added, Announcement WebP cover image upload wired, stale admin form states synced via derived-draft pattern). Remaining optional refactor: Task 2.5 (`api.ts` modular split) and live `VITE_GOOGLE_DRIVE_API_KEY` verification.
- **Phase 3 (Feature Completion):** **Completed** (real PDF view/download in `TransparencyReportModal` + Admin preview, Hybrid Form Strategy in `EceShareModal`/`SafeSpaceModal` with real pending Supabase vent submissions, `'maintenance'` status badge fixed, live `contacts`/`Header`/`SearchModal` connected, PUP Maragondon Campus branding unified, `"NAME"` placeholders & dead code/assets removed, delete confirmations added).
- **TypeScript (`npx tsc --noEmit` & `tsc -b`):** Passing (**0 errors** across `tsconfig.app.json` and `tsconfig.node.json`).
- **Linter (`npm run lint` / `oxlint`):** Passing (**0 errors, 0 warnings**).
- **Production Build (`npm run build`):** Passing (`vite build` completes cleanly; >500 KB bundle split tracked in Phase 5).
- **Phase 4 (UI/UX Polish, Design System, E-Library & TransparEnCE):** **Completed** — All ~75 missing CSS classes for the 7 expanded admin modules + `SocialEmbedView` styled in dark/light themes; E-Library upgraded to single-file inline Google Drive Preview with live Drive thumbnails (no modal); TransparEnCE upgraded with live file thumbnails (Google Drive / PDF / Image), search & category filters, and inline modal preview; shared spacing/radius/focus tokens formalized, duplicate blocking font `@import` removed, dark-mode search bar WCAG contrast fixed, desktop dock tooltips & `Info` About icon added, mobile feature-card CSS cascade bug fixed, keyboard accessibility + `prefers-reduced-motion` implemented across Home, Header, Nav, and Search.
- **Phase 5 (Security & Performance):** **Completed** — `AdminPortal` code-split via `React.lazy`, Vite 8 Rolldown vendor chunking (`index.js` ~170 KB / ~47 KB gzipped, zero >500 KB warnings), lazy tab data loading (3 queries on initial `#home` mount instead of 11), React `ErrorBoundary` added, `sanitizeHttpUrl()` / `assertSafeOptionalUrl()` enforced across CMS mutations and public views, zero `dangerouslySetInnerHTML`, and production `Content-Security-Policy` headers configured in `vercel.json`.
- **ECE-Share Auto-Availability & Excel/CSV Upgrade (Completed Dec 25, 2026):**
  - Added `supabase/migrations/20261225_eceshare_loans_and_stock.sql` (`available_quantity` column on `eceshare_items` + RLS-protected `eceshare_loans` borrow/return ledger with zero public PII `SELECT` and explicit PostgreSQL `GRANT`s).
  - Public `EceSharePage` & `EceShareModal` display live `available / total` unit counts and include an in-app **Borrow Request Form** (persisting `status = 'pending'`) alongside optional external Google Forms links.
  - Admin `AdminEceShareManager` includes a **Borrow & Return Desk** (1-click **Approve & Release**, **Mark Returned**, **Decline**, and **Log Walk-In Borrow** that automatically decrement/restore live stock on the public website), an inline **Quick-Add** bar, inline **`-`/`+` live stock steppers**, and a zero-dependency native **Excel (`.xlsx`) / CSV Import, Export & Blank Template** engine (`src/lib/eceShareSpreadsheet.ts`).
  - Added Supabase Storage WebP cover image upload to `AdminFeaturedPostsManager.tsx` and removed the unused top banner setting from `AdminSettingsManager.tsx`.
- **Phase 6.1 (Automated Test Suite — Vitest):** **Completed** — `vitest` + `jsdom` configured in `vitest.config.ts` (`npm test`), with **22 passing unit tests** across Google Drive validation, URL sanitization, FB/IG social URL parsing, and ECE-Share `.xlsx`/`.csv` import/export round-trips.
- **Performance Optimization Pass (Completed Dec 25, 2026):**
  - Resized `public/LogoJIECEP.png` (`1,289.68 KB` → `177.56 KB`), `public/JIECEPGraduationCapLogo.png` (`104.60 KB` → `15.15 KB`), and created `public/favicon.png` (`5.73 KB`).
  - Split `src/styles/admin.css` out of `src/index.css` into lazy-loaded `AdminPortal.tsx` (`index.css` dropped `152.08 KB` → `94.65 KB` / `16.37 KB` gzip).
  - Route- & modal-level `React.lazy()` code-splitting in `src/App.tsx` (`index.js` dropped `187.10 KB` → `105.35 KB` / `31.18 KB` gzip; total initial JS `160.4 KB` gzip < `200 KB` budget).
  - Trimmed unused Google Fonts (`Cinzel`, `Montserrat`, `Great Vibes`) in `index.html` (5 families / 18 weights → 2 families / 8 weights).
  - Eliminated 6 duplicate Supabase queries per Admin refresh via in-memory `computeAdminMetrics()` and parallelized `reorderFeaturedPosts()`.
  - Added immutable `Cache-Control` headers in `vercel.json` and explicit `width`/`height`/`loading="lazy"`/`decoding="async"`/`fetchPriority="high"` attributes on images.
- **Phase 7.3 (Officer Operations Runbook):** Authored in `DesignContext/OPERATIONS_RUNBOOK.md` covering Vercel setup, officer onboarding/offboarding, E-Library Drive workflows, ECE-Share Excel & borrow/return operations, and free-tier monitoring.
- **Remaining:** Manual live QA walkthrough (Phase 6.2–6.3) and final Vercel production deployment + smoke test (Phase 7.1–7.3).

---

## 8. Architectural Decisions & Constraints (Confirmed)

1. **Free-Tier First Constraint:** The platform operates on free tiers (Vercel static SPA + Supabase 500 MB DB / 1 GB Storage / 2 GB egress + Google Drive for heavy academic files). Never store course PDFs or Base64 uploads in PostgreSQL.
2. **Confirmed Backend & Hosting Architecture:** **Vercel (Static SPA) + Supabase (PostgreSQL, Google OAuth, Storage) + Google Drive API v3.** The legacy local JSON server (`server/`) is retired.
3. **Confirmed Official Campus Identity:** **Polytechnic University of the Philippines – Maragondon Campus (PUP-MC)**, official email `pupmbjiecep@gmail.com`. All remaining *PUP Manila* references will be standardized to *PUP Maragondon Campus*.
4. **Confirmed Public Form Strategy (Hybrid):**
   - **ECE-Share Borrow / Return Requests:** External **Google Forms** (URLs managed in Website Settings). Clicking an equipment card opens the Item Details modal with a direct Google Form CTA.
   - **Safe SpaECE Confidential Concerns / Grievances:** External **Google Forms** (URL managed in Safe SpaECE / Website Settings) for maximum privacy and zero PII exposure in the web DB.
   - **Safe SpaECE Community Encouragement Wall:** **In-app Supabase submission** (`safe_space_vents`, `status = 'pending'` → officer approval in `AdminSafeSpaceManager`), with optional NGL URL override if configured.
5. **Security Non-Negotiable:** All administrative authorization is enforced server-side via Supabase RLS (`is_admin()`, `is_super_admin()`) + verified Supabase OAuth JWTs, never via client `localStorage` or dev bypasses.
