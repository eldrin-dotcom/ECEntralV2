# ECENTRAL 2.0 — Master End-to-End Development Roadmap

> **Baseline Reference:** [DesignContext/README.md](./README.md)  
> **Locked-In Decisions:** Vercel (SPA) + Supabase + Google Drive API v3 | Official Chapter: **PUP Maragondon Campus (PUP-MC)** | Public Forms: **Hybrid Strategy** (Google Forms for ECE-Share Borrow/Return & Safe SpaECE Confidential Concerns; In-App Supabase moderated flow for Community Encouragement Wall with optional NGL override).  
> **Usage:** Follow phases sequentially. Update checkboxes only after each task meets its acceptance criteria and is verified against the running application. Do not skip dependencies.

---

## Implementation Strategy & Execution Rules

1. **Follow Phase Sequence & Dependencies:** Complete blocking foundation and security tasks (Phase 1) before wiring features (Phases 2–3) or polishing visuals (Phase 4).
2. **Functionality Over Cosmetics:** Ensure authentication, database persistence, API contracts, and real user workflows work reliably before adding visual enhancements.
3. **Reuse Existing Working Architecture:** Build on the existing React 19 + TypeScript + Vite + Supabase + Google Drive architecture. Do not rewrite working public pages or introduce unnecessary frameworks/libraries.
4. **Commit to One Backend Source of Truth:** Consolidate on **Supabase (PostgreSQL + Auth + Storage) + Google Drive API v3** as the production backend and retire or clearly isolate the legacy local JSON server (`server/`).
5. **No Silent Failures:** Remove mock/no-op fallbacks on admin write operations. Every failed mutation must surface a clear error message to the officer.
6. **Verify Before Checking Off:** Every completed task must pass `tsc --noEmit`, `oxlint`, and manual or automated verification of its acceptance criteria.
7. **Keep Documentation Synchronized:** Update `DesignContext/README.md` and this roadmap whenever schemas, environment variables, or architecture change.
8. **Incremental Execution:** Execute one phase or logical task group at a time; never attempt to implement the entire roadmap in a single unverified pass.

---

## Phase 1: Foundation & Stabilization

**Goal:** Resolve deployment blockers, eliminate critical security/auth bypasses, stabilize the backend strategy, and establish clean repository and environment hygiene.

- [x] **1.1 Commit to Single Backend Architecture & Fix Server Entry** *(Priority: Critical)*
  - **Reason:** The codebase was split between `server/` (3 modules only; `server/index.js` crashed on startup) and Supabase (13 tables), causing silent write failures and route mismatches.
  - **Affected files/modules:** `server/*` (deleted), `vite.config.ts`, `package.json`, `vercel.json`, `src/services/api.ts`, `DesignContext/README.md`
  - **Dependencies:** Architecture decision confirming Vercel + Supabase + Google Drive API v3.
  - **Subtasks:**
    - [x] Confirm production hosting target (Vercel Static SPA + Supabase + Google Drive API v3).
    - [x] Remove broken `serve` script, Vite middleware, and legacy `server/` directory; add `vercel.json` with SPA rewrite and security headers.
    - [x] Remove all dead `/api/*` calls from `src/services/api.ts`.
    - [x] Document the chosen architecture in `DesignContext/README.md`.
  - **Acceptance criteria:** Running production build succeeds with zero `ERR_MODULE_NOT_FOUND` errors, and no frontend service call points to a non-existent `/api/*` route. *(Verified via `tsc -b && vite build`.)*

- [x] **1.2 Fix Repository Hygiene & Protect Sensitive Files** *(Priority: Critical)*
  - **Reason:** `.env` and `server/data/ecentral-db.json` (which stored session tokens and test records) were not gitignored, and `dist/` was tracked in git.
  - **Affected files/modules:** `.gitignore`, `.env`, `.env.example`, `dist/`
  - **Dependencies:** None.
  - **Subtasks:**
    - [x] Add `.env`, `.env.*` (with `!.env.example`), and `*.tsbuildinfo` to `.gitignore`.
    - [x] Untrack `dist/` and `*.tsbuildinfo` from git index locally (`git rm -r --cached dist tsconfig.app.tsbuildinfo tsconfig.node.tsbuildinfo`).
    - [x] Remove legacy `server/data/ecentral-db.json` (deleted with `server/`).
    - [x] Rewrite `.env.example` documenting every required `VITE_*` variable for Vercel + Supabase + Google Drive API v3 without real credentials.
  - **Acceptance criteria:** `git status` never shows `.env`, `dist/`, or runtime JSON session files as trackable changes; `.env.example` matches all `import.meta.env.*` references.

- [x] **1.3 Provision & Verify Supabase Project and Migrations** *(Priority: Critical)*
  - **Reason:** All 3 SQL migrations had to be executed and verified against the live Supabase project with real credentials.
  - **Affected files/modules:** `.env`, `supabase/migrations/20261115_init_ecentral_cms.sql`, `supabase/migrations/20261115_optimize_free_tier.sql`, `supabase/migrations/20261224_harden_rls_and_cleanup.sql`, `src/lib/supabase.ts`
  - **Dependencies:** Task 1.1, Task 1.2, human provisioning of Supabase project.
  - **Subtasks:**
    - [x] Create Supabase project and populate local `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`).
    - [x] Execute all 3 migrations in order on Supabase (including explicit `GRANT` privileges) and verify all 13 tables, composite indexes, `prune_activity_logs` trigger, hardened RLS policies, and `ecentral-media` bucket exist without SQL errors.
    - [x] Configure Supabase Email + Password auth (disable "Allow new users to sign up") and create the initial officer account(s) in Authentication → Users matching `public.admin_users`.
    - [x] Verify `isSupabaseConfigured` evaluates to `true` in the running app.
  - **Acceptance criteria:** App connects to live Supabase, public read queries succeed against seeded tables, and officer login into Admin Portal succeeds.

- [x] **1.4 Repair Authentication Flow & Eliminate All Auth Bypasses** *(Priority: Critical)*
  - **Reason:** Previous auth had broken OAuth wiring, unverified JWT fallback in `server/auth.ts`, `loginDevOfficer()` session fabrication, `localStorage` fallback in `checkSession()`, and hardcoded demo passcodes in `AdminModal.tsx`.
  - **Affected files/modules:** `src/components/admin/AdminAuthView.tsx`, `src/components/admin/AdminPortal.tsx`, `src/lib/supabase.ts`, `src/services/api.ts`, `src/components/AdminModal.tsx` (deleted)
  - **Dependencies:** Task 1.3.
  - **Subtasks:**
    - [x] Wire `AdminAuthView.tsx` to Supabase Email + Password (`signInWithEmailPassword`) with deferred `onAuthStateChange` session handling in `AdminPortal.tsx`.
    - [x] After sign-in completes, verify the authenticated user's email against `public.admin_users` (`is_active = true`); if absent or inactive, sign out immediately and render the Access Denied view showing the rejected email.
    - [x] Remove `loginDevOfficer()` fake token fabrication and remove the `localStorage` fallback in `checkSession()`.
    - [x] Delete legacy `server/` (eliminating `server/auth.ts` unverified JWT fallback and `/api/auth/dev-login`).
    - [x] Delete unused legacy `src/components/AdminModal.tsx` (contained hardcoded demo passcodes).
    - [x] Verify live Email + Password login against live Supabase project.
  - **Acceptance criteria:** Authorized allowlisted officer accounts sign in and obtain real Supabase JWT sessions; unauthorized accounts receive Access Denied and cannot execute any admin queries; unauthenticated/expired sessions are rejected cleanly on reload.

- [x] **1.5 Fix Supabase RLS & Storage Security Policies** *(Priority: Critical)*
  - **Reason:** `ecentral-media` allowed uploads by any authenticated user instead of admins only; `safe_space_vents` allowed unauthenticated public inserts directly into `'published'` status; `site_settings` RLS conflicted with `admin_editor` edits in About/Safe Space; table-level `GRANT`s were missing for `anon`/`authenticated`.
  - **Affected files/modules:** `supabase/migrations/20261224_harden_rls_and_cleanup.sql`
  - **Dependencies:** Task 1.3.
  - **Subtasks:**
    - [x] Author and apply migration updating `storage.objects` `INSERT`/`UPDATE`/`DELETE` policies on `ecentral-media` to require `public.is_admin()`.
    - [x] Author and apply migration altering `public.safe_space_vents` default `status` to `'pending'` and restricting public `INSERT` policy to `WITH CHECK (status = 'pending' AND LENGTH(TRIM(message)) BETWEEN 3 AND 1000)`.
    - [x] Author and apply migration updating `public.site_settings` write policy to `public.is_admin()`, hardening `SET search_path = public, auth`, adding self-read policy on `admin_users`, and applying least-privilege table `GRANT`s for `anon` and `authenticated`.
    - [x] Verify authenticated admin session reads `admin_users` and accesses CMS dashboard cleanly.
  - **Acceptance criteria:** Verified via Supabase client tests: non-admin authenticated user cannot upload to `ecentral-media`; anonymous vent insert is forced to `'pending'` and hidden from public SELECT until approved by an admin; `admin_editor` and `super_admin` permissions match UI controls.

- [x] **1.6 Fix E-Library Folder Registration Payload & Sync Bugs** *(Priority: Critical)*
  - **Reason:** `AdminLibraryManager` sent `originalUrl`, while `registerLibraryFolder()` expected `folderUrl`, breaking folder registration with `undefined` URL and `NOT NULL` DB violations. Clicking "Sync Drive" failed to update React state, and invalid Drive validations were treated as verified.
  - **Affected files/modules:** `src/components/admin/AdminLibraryManager.tsx`, `src/components/admin/AdminPortal.tsx`, `src/services/api.ts`
  - **Dependencies:** None for code fix; live sync verification occurs in Task 2.2 / 6.2.
  - **Subtasks:**
    - [x] Align the TypeScript interface (`RegisterLibraryFolderInput`) between `AdminLibraryManager.onCreate`, `AdminPortal`, and `registerLibraryFolder()` (removed `as any` cast in `AdminPortal.tsx`).
    - [x] Validate `originalUrl` / `folderUrl` with `extractDriveFolderId` before submission, reject invalid Drive verification results (`!result.isValid`), and store properly in `library_folders.original_url` and `drive_folder_id`.
    - [x] Wire `onSync` callback from `AdminPortal` into `AdminLibraryManager` so syncing refreshes admin folder state and public E-Library data immediately.
  - **Acceptance criteria:** Registering a Google Drive folder saves a valid `drive_folder_id` and `original_url` in Supabase without errors; syncing updates `files` and `last_synced_at` in both DB and UI immediately.

---

## Phase 2: Core Functionality

**Goal:** Fix broken core CMS workflows, eliminate silent write failures, restore real social media parsing and Google Drive verification, and ensure database persistence works end-to-end.

- [x] **2.1 Restore Real Social Media URL Parsing & Fix Feature Reordering** *(Priority: High — Completed during Phase 1 `api.ts` cleanup)*
  - **Reason:** `parseSocialMediaUrl()` in `src/services/api.ts` was a stub that accepted any string and omitted `postId`/`embedHtml`, breaking URL validation and Instagram embeds.
  - **Affected files/modules:** `src/services/api.ts`, `src/components/admin/AdminFeaturedPostsManager.tsx`, `src/components/SocialEmbedView.tsx`
  - **Dependencies:** Task 1.1.
  - **Subtasks:**
    - [x] Implement real client-side `parseSocialMediaUrl()` supporting Facebook posts/reels/permalinks and Instagram `/p/`, `/reel/`, `/tv/` shortcodes, rejecting non-FB/IG or malformed URLs with descriptive errors.
    - [x] Populate `platform`, `postId`, `originalUrl`, and official embed URLs on creation and update.
    - [x] Remove local server `PATCH`/`PUT` mismatch (retired `server/`) and check Supabase reorder updates for errors.
  - **Acceptance criteria:** Valid FB and IG URLs extract platform + `postId` and render embeds/fallbacks properly; invalid URLs are rejected with inline errors; reordering persists across page reload.

- [ ] **2.2 Harden Google Drive Integration & Remove Silent Mock Masking** *(Priority: High — Code completed; pending live `VITE_GOOGLE_DRIVE_API_KEY`)*
  - **Reason:** `googleDriveService.ts` previously generated 4 fake files with `isValid: true` whenever `VITE_GOOGLE_DRIVE_API_KEY` was missing or errors occurred.
  - **Affected files/modules:** `src/services/googleDriveService.ts`, `src/components/admin/AdminLibraryManager.tsx`, `.env.example`
  - **Dependencies:** Task 1.6, Google Cloud Drive API Key provisioned (with HTTP referrer restriction).
  - **Subtasks:**
    - [ ] Configure `VITE_GOOGLE_DRIVE_API_KEY` in `.env` and Vercel (restricted to allowed domains & Google Drive API in Google Cloud Console).
    - [x] Remove silent fallback to fabricated files on live API failure; return clear actionable errors for 403 (folder not shared as *"Anyone with the link can view"*), 404 (folder not found), 429 (quota), non-folder links, and missing API key.
    - [x] Support nested subfolders in Drive responses (`fileExtension: 'folder'`, direct folder view links, `orderBy=folder,name`).
    - [x] Remove duplicate Drive logic in `server/googleDrive.ts` (deleted with `server/`).
  - **Acceptance criteria:** Pasting a public Drive folder retrieves real file names, MIME types, sizes, and view/download links; pasting a private or nonexistent Drive folder fails verification with an actionable error message and blocks publishing.

- [x] **2.3 Eliminate Base64 Storage Fallback & Wire Media Upload Across CMS** *(Priority: High)*
  - **Reason:** `uploadMedia()` in `src/lib/supabase.ts` previously converted files up to 5 MB into Base64 Data URLs on storage errors; `AdminAnnouncementsManager` also lacked an image upload control.
  - **Affected files/modules:** `src/lib/supabase.ts`, `src/components/admin/AdminAnnouncementsManager.tsx`
  - **Dependencies:** Task 1.3, Task 1.5.
  - **Subtasks:**
    - [x] Remove the Base64 Data URL fallback from `uploadMedia()`; return `{ url: '', error }` so failed uploads are reported to the officer instead of bloating the database.
    - [x] Validate allowed MIME types (`image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/svg+xml`, `application/pdf`) client-side before upload.
    - [x] Add optional cover image file upload (using `uploadMedia(..., 'announcements')` + WebP compression) alongside URL input in `AdminAnnouncementsManager.tsx`.
  - **Acceptance criteria:** Uploaded images compress to WebP and store in `ecentral-media` returning public URLs; failed uploads display an error banner and never write `data:` URIs to PostgreSQL.

- [x] **2.4 Eliminate Silent Write Swallowing & Fix Stale Admin Form States** *(Priority: High)*
  - **Reason:** Several `api.ts` write functions previously succeeded silently when Supabase was unconfigured, and 4 admin managers failed to sync local `useState` when parent props updated asynchronously.
  - **Affected files/modules:** `src/services/api.ts`, `src/components/admin/AdminPortal.tsx`, `src/components/admin/AdminSettingsManager.tsx`, `src/components/admin/AdminAboutManager.tsx`, `src/components/admin/AdminEceShareManager.tsx`, `src/components/admin/AdminSafeSpaceManager.tsx`
  - **Dependencies:** Task 1.1, Task 1.3.
  - **Subtasks:**
    - [x] Remove silent catch/no-op returns from all write functions in `src/services/api.ts` so Supabase errors propagate to the UI with clear error feedback.
    - [x] Synchronize form state (`formData`, `orgData`, `contactData`, `dutyData`, `currentDiscordUrl`) using derived-draft state so live async Supabase props always display immediately without `set-state-in-effect` warnings.
    - [x] Ensure `AdminPortal` catches and displays errors via an error toast instead of failing silently.
  - **Acceptance criteria:** Opening Settings, About, ECE-Share Duty Officer, or Safe Space immediately displays the live database values; intentionally triggering a DB error displays an error message instead of a fake success toast.

- [ ] **2.5 Refactor Monolithic `src/services/api.ts` into Domain Modules** *(Priority: Medium — Optional refactor before Phase 6 testing)*
  - **Reason:** `src/services/api.ts` mixes auth, caching, and 10 CMS domains, making maintenance and testing heavier.
  - **Affected files/modules:** `src/services/api.ts`, new modular files under `src/services/`
  - **Dependencies:** Tasks 2.1–2.4.
  - **Subtasks:**
    - [ ] Split `src/services/api.ts` into cohesive domain modules while preserving a clean barrel export (`src/services/api.ts`) so existing imports continue working seamlessly.
    - [ ] Enforce strict TypeScript types on all DB mappers and payloads (remove `any` casts).
  - **Acceptance criteria:** All modules compile with `tsc --noEmit` (0 errors) and no single service file exceeds ~300 lines.

---

## Phase 3: Feature Completion

**Goal:** Replace every simulated public modal and hardcoded mock search/prop with real backend-connected workflows, remove dead code, and standardize branding and seed data.

- [x] **3.1 Wire Real PDF Viewing & Downloading in `TransparencyReportModal`** *(Priority: High)*
  - **Reason:** `TransparencyReportModal.tsx` previously ran a fake `setTimeout` and ignored `report.pdfUrl`, making uploaded official reports undownloadable.
  - **Affected files/modules:** `src/components/TransparencyReportModal.tsx`, `src/components/admin/AdminTransparencyManager.tsx`, `src/components/admin/AdminPortal.tsx`
  - **Dependencies:** Task 2.3.
  - **Subtasks:**
    - [x] Replace fake `handleDownload()` with real view & download links using sanitized `report.pdfUrl` (`noopener,noreferrer`).
    - [x] Show disabled `"PDF Not Yet Attached"` state when `report.pdfUrl` is empty instead of pretending to download.
    - [x] Pass `onSelectPreview` from `AdminPortal` to `AdminTransparencyManager` rendering `TransparencyReportModal` directly inside Admin Portal.
  - **Acceptance criteria:** Clicking "Download Official PDF" opens/downloads the actual attached PDF; reports without a `pdfUrl` show an accurate unavailable state; Admin preview opens `TransparencyReportModal`.

- [x] **3.2 Implement Real Public Workflows for Safe SpaECE & ECE-Share Modals (Hybrid Form Strategy)** *(Priority: High)*
  - **Reason:** `SafeSpaceModal` and `EceShareModal` previously ran fake `setTimeout` + `alert()` simulations that discarded user submissions.
  - **Affected files/modules:** `src/components/SafeSpaceModal.tsx`, `src/components/SafeSpacePage.tsx`, `src/components/EceShareModal.tsx`, `src/components/EceSharePage.tsx`, `src/App.tsx`
  - **Dependencies:** Task 1.5, approved Hybrid Form Strategy.
  - **Subtasks:**
    - [x] Connect `SafeSpaceModal` (`mode === 'anonymous'`) to real `createSafeSpaceVent(..., false)` so anonymous student notes persist to `public.safe_space_vents` with `status: 'pending'` for officer moderation, replacing `alert()` with an inline confirmation view.
    - [x] Connect `SafeSpaceModal` (`mode === 'concern'`) and `SafeSpacePage` channels to `siteSettings.safeSpaceFormUrl` / `siteSettings.nglUrl` / `siteSettings.facebookUrl` (with fallback notice & official PUP-MC welfare email).
    - [x] Connect `EceSharePage` and `EceShareModal` to real-time `availableQuantity` stock tracking, in-app **Borrow Request Form** (`eceshare_loans`), and optional `siteSettings.borrowFormUrl` / `returnFormUrl`, plus Admin **Borrow & Return Desk** (auto-updating public stock on release/return) and **Excel (`.xlsx`) / CSV Import, Export & Quick-Add** (`supabase/migrations/20261225_eceshare_loans_and_stock.sql`, `src/lib/eceShareSpreadsheet.ts`).
    - [x] Fix `EceSharePage.tsx` so items with `status === 'maintenance'` display `'MAINTENANCE'` instead of `'BORROWED'`, and add keyboard navigation (`Enter`/`Space`).
  - **Acceptance criteria:** Anonymous vents appear in `AdminSafeSpaceManager` as pending and publish to the public wall upon approval; zero `setTimeout` fake submission alerts remain anywhere in public modals; `'maintenance'` items render accurately.

- [x] **3.3 Connect Live Data to `AboutPage`, `Header`, and `SearchModal`** *(Priority: High)*
  - **Reason:** `AboutPage` never received live `contacts` from `App.tsx`; `Header` ignored `siteSettings` branding; `SearchModal` searched hardcoded `INITIAL_*` arrays for Library, Transparency, and ECE-Share.
  - **Affected files/modules:** `src/App.tsx`, `src/components/AboutPage.tsx`, `src/components/Header.tsx`, `src/components/SearchModal.tsx`
  - **Dependencies:** Task 2.4.
  - **Subtasks:**
    - [x] Pass live `contacts` (derived from `siteSettings`) from `App.tsx` into `<AboutPage />`.
    - [x] Wire `siteSettings.logoUrl` and `siteSettings.siteName` into `Header.tsx`.
    - [x] Pass live `libraryFolders` (mapped to searchable lessons including Drive filenames), `transparencyReports`, and `eceShareItems` from `App.tsx` into `SearchModal.tsx`.
  - **Acceptance criteria:** Updating contacts, logo, library folders, transparency reports, or ECE-Share items in Admin Portal immediately reflects in `AboutPage`, `Header`, and `SearchModal` results.

- [x] **3.4 Clean Up Dead Code, Placeholder Data & Campus Branding Inconsistencies** *(Priority: Medium)*
  - **Reason:** Unused components (`AdminPlaceholders.tsx`), unused Vite starter assets, 16 `"NAME"` officer placeholders in `aboutData.ts`, and conflicting PUP Manila vs. PUP Maragondon references confused users and maintainers.
  - **Affected files/modules:** `src/components/admin/AdminPlaceholders.tsx` (deleted), `src/data/aboutData.ts`, `src/data/mockData.ts`, `index.html`, `src/App.tsx`, `src/components/AboutPage.tsx`, `src/components/admin/AdminUsersManager.tsx`, `src/components/admin/AdminAboutManager.tsx`, `src/assets/*` (deleted), `public/favicon.svg` & `public/icons.svg` (deleted)
  - **Dependencies:** Confirmed PUP Maragondon Campus identity.
  - **Subtasks:**
    - [x] Remove unused `src/components/admin/AdminPlaceholders.tsx` and unused Vite starter template assets.
    - [x] Standardize campus name, descriptions, and official emails consistently to **PUP Maragondon Campus (PUP-MC)** across `index.html`, `src/`, and `.env.example`.
    - [x] Remove 16 `"NAME"` placeholders from `src/data/aboutData.ts` and render clean empty-roster messages in `AboutPage.tsx` until real officers are added in Supabase.
    - [x] Add confirmation dialogs for destructive actions in `AdminUsersManager` and `AdminAboutManager`.
  - **Acceptance criteria:** Zero conflicting campus references; no `"NAME"` placeholder cards on live About Us page; every destructive admin delete action requires confirmation.

---

## Phase 4: UI/UX & Responsiveness

**Goal:** Complete all missing CSS styles for the expanded CMS modules and social embeds, verify responsive layouts across all breakpoints, and ensure accessible, consistent UI states.

- [x] **4.1 Implement Missing Styles for 7 Expanded Admin Modules** *(Priority: High)*
  - **Reason:** `AdminTransparencyManager`, `AdminEceShareManager`, `AdminSafeSpaceManager`, `AdminAboutManager`, `AdminSettingsManager`, `AdminUsersManager`, and `AdminActivityLogsView` previously used ~75 CSS classes missing from `src/styles/admin.css`.
  - **Affected files/modules:** `src/styles/admin.css`, all 7 expanded admin manager components
  - **Dependencies:** Phase 2 completion.
  - **Subtasks:**
    - [x] Audit every class name used across all 11 admin modules and implement complete styles in `src/styles/admin.css` supporting both `[data-theme='dark']` and `[data-theme='light']`.
    - [x] Style responsive data tables (`.admin-table-responsive`) with clean horizontal scroll containment and mobile action stacking so no page-level horizontal overflow occurs.
    - [x] Style `.file-upload-box`, `.admin-modal-box`, `.admin-form-success-banner`, and `.admin-form-error-banner` consistently with ECENTRAL's glassmorphism system.
  - **Acceptance criteria:** All 11 Admin Portal tabs render with cohesive typography, contrast, spacing, borders, and button/modal styling in both dark and light modes with zero unstyled raw HTML elements.

- [x] **4.2 Style `SocialEmbedView` & Fallback Cards** *(Priority: High)*
  - **Reason:** `SocialEmbedView.tsx` previously used `.social-embed-container`, `.social-embed-header`, `.social-open-orig-btn`, `.embed-frame-wrapper`, `.embed-loading-indicator`, `.social-iframe`, and `.embed-fallback-card` with zero CSS definitions.
  - **Affected files/modules:** `src/components/SocialEmbedView.tsx`, `src/styles/admin.css`
  - **Dependencies:** Task 2.1.
  - **Subtasks:**
    - [x] Add responsive styling for `.social-embed-container`, `.embed-frame-wrapper`, `.social-iframe` (constrained height/width, no overflow on 360px screens), loading spinner, and `.embed-fallback-card`.
    - [x] Verify dark and light theme contrast for badges and fallback links.
  - **Acceptance criteria:** Facebook and Instagram embeds and fallback cards render cleanly inside `SectionModal` on mobile (`360px`) through desktop (`1440px`) without clipping or horizontal overflow.

- [x] **4.3 Standardize Loading, Empty, Error, Accessibility & Inline E-Library Reader** *(Priority: Medium)*
  - **Reason:** Interactive `<div role="button">` cards lacked keyboard handlers, public modals lacked `Escape` closing, and E-Library needed real Google Drive thumbnails + an inline Google Preview reader without a modal popup.
  - **Affected files/modules:** `src/App.tsx`, `src/components/LibraryPage.tsx`, `src/components/TransparencyPage.tsx`, `src/components/EceSharePage.tsx`, `src/components/LessonModal.tsx` (removed), `src/index.css`
  - **Dependencies:** Tasks 4.1, 4.2.
  - **Subtasks:**
    - [x] Add loading indicators for Admin Portal auth verification and Google Drive inline preview iframe.
    - [x] Add `onKeyDown` (`Enter`/`Space`) across `LibraryPage`, `TransparencyPage`, and `EceSharePage` interactive cards.
    - [x] Add global `Escape` key handler for public modals in `App.tsx`.
    - [x] Eliminate `LessonModal` and replace with an inline E-Library Google Drive workspace featuring real Drive thumbnails (`referrerPolicy="no-referrer"` + graceful fallbacks), per-file **Review** (Google Drive Preview iframe without downloading) and **Download** buttons.
  - **Acceptance criteria:** Full keyboard navigation works across nav, cards, and modals; E-Library renders real Google Drive thumbnails and previews files inline without a modal.

- [ ] **4.4 Verify Responsive Design Across Target Breakpoints** *(Priority: Medium — Mobile/tablet UI/UX refinement layer authored for `320px`–`1440px`; live visual browser walkthrough remains pending Chrome DevTools/manual check)*
  - **Reason:** Both public pages and all 11 admin modules must work cleanly from small phones (`320px`) and tablets (`600px`–`1024px`) to wide desktop monitors without horizontal overflow.
  - **Affected files/modules:** `src/index.css`, `src/styles/admin.css`, `src/components/AboutPage.tsx`
  - **Dependencies:** Tasks 4.1–4.3.
  - **Subtasks:**
    - [x] Add responsive media queries (`1024px`, `768px`, `600px`, `480px`, `374px`) across all public pages, modals, navigation dock/sheet, `AboutPage` responsive card slicing (7/4/3/2), inline E-Library reader, `SocialEmbedView`, and all 11 Admin Portal modules (touch targets ≥ 44px, `16px` mobile inputs to prevent iOS zoom, safe-area padding, tablet multi-column grids).
    - [ ] Perform final interactive browser QA across `320px`, `360px`, `375px`, `390px`, `430px`, `600px`, `768px`, `820px`, `1024px`, `1280px`, and `1440px` in dark and light themes.
  - **Acceptance criteria:** Zero unintended horizontal scrolling (`document.documentElement.scrollWidth <= window.innerWidth`) and zero clipped controls across all target widths.

---

## Phase 5: Security & Performance

**Goal:** Harden authentication, API/RLS boundaries, frontend bundle performance, and Supabase free-tier quota resilience.

- [x] **5.1 Code-Split Admin Portal & Optimize Initial Public Data Loading** *(Priority: High)*
  - **Reason:** `App.tsx` previously bundled `AdminPortal` into the main public chunk (~760 KB JS) and fetched all 11 datasets on initial mount even when visiting `#home`.
  - **Affected files/modules:** `src/App.tsx`, `vite.config.ts`
  - **Dependencies:** Phase 2 & Phase 3 completion.
  - **Subtasks:**
    - [x] Lazy-load `AdminPortal` via `React.lazy()` + `<Suspense>` so public visitors only load the `150 KB` admin chunk when navigating to `#admin`.
    - [x] Load Home-critical datasets (`announcements`, `features`, `siteSettings`) on initial mount (3 queries instead of 11), and fetch tab-specific datasets lazily on tab activation or when `SearchModal` opens.
    - [x] Configure Vite 8 `build.rolldownOptions.output.codeSplitting` splitting `vendor-react`, `vendor-supabase`, and `vendor-icons` so zero chunks exceed 500 KB (`index.js` dropped to `169.5 KB` / `47 KB` gzipped).
  - **Acceptance criteria:** `npm run build` produces zero >500 KB chunk warnings; visiting `#home` downloads neither `AdminPortal` nor unrelated tab tables until needed.

- [x] **5.2 Resolve React Effect Lint Warnings & Error Boundaries** *(Priority: Medium)*
  - **Reason:** Previous code had 2 `react/set-state-in-effect` warnings and no React Error Boundary.
  - **Affected files/modules:** `src/App.tsx`, `src/components/admin/AdminPortal.tsx`, `src/components/ErrorBoundary.tsx`
  - **Dependencies:** Task 5.1.
  - **Subtasks:**
    - [x] Refactor initial fetch effects in `App.tsx` and `AdminPortal.tsx` with cancellation flags (`npm run lint` exits with **0 errors and 0 warnings**).
    - [x] Wrap public page routes and `AdminPortal` in `<ErrorBoundary>` with clean Try Again / Reload recovery controls.
  - **Acceptance criteria:** `npm run lint` exits with **0 errors and 0 warnings**; render crashes display recovery UI instead of a white screen.

- [x] **5.3 Security Audit, Input Sanitization & Production Headers** *(Priority: High)*
  - **Reason:** User-supplied CMS URLs needed strict validation against `javascript:` / unsafe scheme injection, and production hosting needed CSP and security headers.
  - **Affected files/modules:** `src/lib/sanitizeUrl.ts`, `src/services/api.ts`, `src/components/SectionModal.tsx`, `src/components/SocialEmbedView.tsx`, `src/components/SafeSpacePage.tsx`, `src/components/AboutPage.tsx`, `vercel.json`
  - **Dependencies:** Tasks 1.4, 1.5, 2.1.
  - **Subtasks:**
    - [x] Add `sanitizeHttpUrl()` & `assertSafeOptionalUrl()` rejecting non-`http:`/`https:` schemes on CMS mutations (`api.ts`) and public render paths (`SectionModal`, `SocialEmbedView`, `SafeSpacePage`, `AboutPage`).
    - [x] Confirmed zero `dangerouslySetInnerHTML` usage across `src/`; added `referrerPolicy="no-referrer"` on `SocialEmbedView` iframe.
    - [x] Configured production `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` headers in `vercel.json`.
    - [ ] Run `npm audit --omit=dev` on a network-connected terminal (blocked in offline sandbox).
    - [x] Removed legacy `server/` wildcard CORS endpoint (retired in Phase 1).
  - **Acceptance criteria:** `javascript:` URLs are blocked at both form validation and render time; `npm audit` has 0 high/critical unmitigated issues; security headers verified on preview/production build.

---

## Phase 6: Testing & Quality Assurance

**Goal:** Establish repeatable automated tests and complete thorough manual QA across all user workflows, auth boundaries, and responsive viewports.

- [x] **6.1 Set Up Unit & Component Test Harness (Vitest)** *(Priority: High)*
  - **Reason:** Zero automated tests previously existed, allowing regressions like the `folderUrl`/`originalUrl` mismatch and `parseSocialMediaUrl` stub to slip through undetected.
  - **Affected files/modules:** `package.json`, `vitest.config.ts`, `src/services/__tests__/googleDriveService.test.ts`, `src/services/__tests__/socialMediaParser.test.ts`, `src/lib/__tests__/sanitizeUrl.test.ts`, `src/lib/__tests__/eceShareSpreadsheet.test.ts`
  - **Dependencies:** Phase 2 & Phase 3 completion.
  - **Subtasks:**
    - [x] Install `vitest` and `jsdom` as devDependencies and configure `vitest.config.ts` + `npm test`.
    - [x] Write unit tests for:
      - `extractDriveFolderId`, `extractDriveFileId`, `formatBytes`, `getExtension`, thumbnail/preview/download URLs, and 403/404/file-link/live-mapping handling in `googleDriveService.ts`.
      - `parseSocialMediaUrl` (valid FB/IG posts/reels, malformed URLs, unsafe schemes, unsupported domains).
      - URL sanitization helper (`http`/`https` vs `javascript:`/`vbscript:`/`data:`/`//` and `allowRelative`).
      - ECE-Share Excel (`.xlsx`) & CSV parser, flexible header mapping, auto-generated asset codes, legacy `.xls` rejection, and full OOXML `.xlsx` round-trip generation/parsing.
  - **Acceptance criteria:** `npm test` runs cleanly and all 22 unit tests pass across 4 test suites.

- [ ] **6.2 Integration & Security Verification Suite** *(Priority: High)*
  - **Reason:** Verify frontend ↔ Supabase ↔ RLS ↔ Google Drive interactions end-to-end against real services.
  - **Affected files/modules:** Test scripts / QA checklist, Supabase staging project
  - **Dependencies:** Tasks 1.3–1.6, 2.1–2.4, 6.1.
  - **Subtasks:**
    - [ ] **Auth & RBAC:** Test authorized `super_admin` login, authorized `admin_editor` login, unauthorized Google account rejection (Access Denied), deactivated officer rejection, session refresh, and logout.
    - [ ] **Draft Isolation:** Verify draft announcements, draft featured posts, draft library folders, draft transparency reports, and pending vents never appear in unauthenticated public queries.
    - [ ] **Storage & RLS:** Verify unauthorized users cannot insert/update/delete rows or upload to `ecentral-media`.
    - [ ] **Google Drive:** Verify public Drive folder sync pulls real files, private folder shows access-denied error, and removing a folder from ECENTRAL leaves the Google Drive folder untouched.
  - **Acceptance criteria:** Every security and integration test passes against the real Supabase instance with zero unauthorized data leaks.

- [ ] **6.3 End-to-End User Workflow & Responsive QA** *(Priority: Medium)*
  - **Reason:** Confirm every public and officer workflow works in real browsers with zero console errors.
  - **Affected files/modules:** All public pages, modals, and 11 Admin Portal tabs
  - **Dependencies:** Phase 4, Task 6.2.
  - **Subtasks:**
    - [ ] Execute E2E walkthroughs (manual or Playwright):
      1. Officer creates Announcement draft → previews → publishes → verifies on public Home → unpublishes → deletes with confirmation.
      2. Officer pastes FB & IG URLs → verifies preview → publishes → reorders → verifies carousel order & embed/fallback modal on Home.
      3. Officer registers public Google Drive folder → verifies files → publishes → verifies in E-Library & `LessonModal` → syncs → unregisters (confirming Drive files untouched).
      4. Officer uploads Transparency PDF → publishes → public user downloads real PDF from `TransparencyReportModal`.
      5. Officer updates ECE-Share item & Duty Officer → public user sees live status & custodian.
      6. Student submits anonymous Safe SpaECE note → appears pending in Admin → officer approves → appears on public wall.
      7. Officer updates About Us / Officers / Contacts / Global Banner → changes appear on public site and `SearchModal`.
    - [ ] Verify all routes, buttons, and forms at `360px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, and `1440px` in both dark and light modes.
  - **Acceptance criteria:** Zero broken routes, zero nonfunctional buttons, zero console errors, and all 7 E2E workflows pass across desktop and mobile.

---

## Phase 7: Deployment & Production Readiness

**Goal:** Deploy ECENTRAL 2.0 to production hosting with verified cloud configuration, HTTPS, monitoring, and documented operational procedures.

- [ ] **7.1 Production Environment & Hosting Configuration** *(Priority: Critical)*
  - **Reason:** Production deployment requires SPA fallback routing, HTTPS, production OAuth origins/redirects, and secret management outside source control.
  - **Affected files/modules:** Hosting config (e.g., `vercel.json` / Netlify `_redirects`), Supabase Auth URL config, Google Cloud Console OAuth & Drive API key restrictions
  - **Dependencies:** Phases 1–6 completed.
  - **Subtasks:**
    - [ ] Configure production environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_GOOGLE_DRIVE_API_KEY`) in hosting provider dashboard.
    - [ ] Add production domain to Supabase Auth **Site URL** and **Redirect URLs** (`https://<domain>/#admin`).
    - [ ] Add production domain to Google Cloud OAuth authorized origins and Google Drive API key HTTP referrer restrictions.
    - [ ] Configure custom domain and verify valid HTTPS certificate.
  - **Acceptance criteria:** Production build deploys cleanly over HTTPS; OAuth redirects and Drive API calls succeed on the production origin without CORS or referrer errors.

- [ ] **7.2 Production Database Verification & Seed Cleanup** *(Priority: Critical)*
  - **Reason:** Production database must contain real organization data (not `"TEST"` or `"NAME"` placeholders) and only real authorized officer emails in `admin_users`.
  - **Affected files/modules:** Supabase production database (`admin_users`, `site_settings`, `organization_info`, `officers`, `safe_space_channels`)
  - **Dependencies:** Task 7.1.
  - **Subtasks:**
    - [ ] Confirm production `admin_users` contains only current authorized JIECEP `super_admin` and `admin_editor` emails.
    - [ ] Populate real organization profile, official social/form links, and active officers.
    - [ ] Verify `trigger_prune_activity_logs` and composite indexes are active in production.
  - **Acceptance criteria:** Production site displays accurate JIECEP content with zero test/placeholder records and verified officer allowlist.

- [ ] **7.3 Post-Deployment Smoke Test & Operations Runbook** *(Priority: High)*
  - **Reason:** Ensure JIECEP officers can operate, maintain, and recover the system across future academic terms without developer intervention.
  - **Affected files/modules:** `DesignContext/README.md` (or new `DesignContext/OPERATIONS_RUNBOOK.md`)
  - **Dependencies:** Task 7.1, Task 7.2.
  - **Subtasks:**
    - [ ] Run live smoke tests on production URL (public navigation, Google OAuth sign-in, create/publish/delete test announcement, Drive sync, PDF download, mobile check).
    - [x] Document officer onboarding/offboarding steps (adding/deactivating officers in `Officer Access` tab during term transitions) in `DesignContext/OPERATIONS_RUNBOOK.md`.
    - [x] Document backup & recovery procedure (ECE-Share Excel exports, Google Drive shared-account best practices, and Supabase free-tier monitoring) in `DesignContext/OPERATIONS_RUNBOOK.md`.
  - **Acceptance criteria:** Live smoke test passes completely on production HTTPS URL; operational runbook is committed in `DesignContext/`.

---

## Definition of Done (Production Launch Criteria)

### Essential Launch Requirements (Must All Be Met)
1. **Authentication & Security:** Production Google OAuth + server-side Supabase allowlist + RLS policies enforced on all tables and storage buckets; zero client-only auth bypasses, zero dev-login backdoors in production, zero exposed secrets in git.
2. **Core Content Persistence:** Announcements, Featured Social Posts, E-Library (Google Drive), TransparEnCE, ECE-Share, Safe SpaECE, About Us, Site Settings, Officer Access, and Activity Logs all read and write reliably to live Supabase PostgreSQL + `ecentral-media` Storage.
3. **Working End-to-End Workflows:** Every public page, modal, download link, search bar, and admin form executes real functionality (no `setTimeout` simulations, no broken `folderUrl` contracts, no silent write no-ops).
4. **External Integrations Verified:** Real Google Drive API v3 folder inspection/sync works with clear permission errors; real Facebook/Instagram link validation, embeds, and fallback cards render cleanly.
5. **UI & Responsive Integrity:** All public pages and all 11 Admin Portal modules are fully styled in dark and light modes with zero missing CSS classes and zero horizontal overflow across `360px`–`1440px`.
6. **Build, Lint & Test Health:** `tsc --noEmit` passes (0 errors), `oxlint` passes (0 errors, 0 warnings), automated unit tests pass, and all 7 E2E workflows pass on the deployed HTTPS production site.
7. **Clean Production Content:** Consistent campus branding, zero `"NAME"` or `"TEST"` placeholder data, and verified officer allowlist.

### Optional Post-Launch Enhancements (Not Blocking Launch)
- Rich-text / Markdown editor toolbar for announcement bodies.
- Scheduled publishing dates (auto-publish / auto-expire announcements via Supabase cron/edge function).
- Dedicated in-app ECE-Share borrowing requisition & approval ledger (if organization moves off Google Forms).
- Automated CI/CD pipeline (GitHub Actions running `tsc`, `oxlint`, `vitest`, and `vite build` on every pull request).
- Real-time Supabase Storage/DB usage telemetry queried into the Dashboard Free-Tier Health Monitor.
- Exportable CSV/JSON audit logs and financial summaries.
