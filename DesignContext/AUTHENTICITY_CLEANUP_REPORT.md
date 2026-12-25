# ECENTRAL 2.0 — Authenticity Audit & Placeholder Cleanup Report

> **Date:** December 25, 2026  
> **Organization:** Junior Institute of Electronics Engineers of the Philippines (JIECEP) — **PUP Maragondon Campus (PUP-MC)**  
> **Scope:** Complete audit and cleanup of fabricated content, sample identities, AI-generated phrasing, stock wireframe visuals, decorative emojis, and misleading links across public pages and the Admin CMS.

---

## 1. Fabricated & Sample Content Removed from Live UI

Previously, when a live Supabase table had zero published entries (or was unreachable), public pages silently fell back to static seed files containing invented officer names, fabricated financial numbers, fictional student posts, and non-existent courses. All production public paths now display **only genuine database records** and clear empty states when no content has been published yet.

| Area / File | Fabricated Content Identified | Cleanup Applied |
|---|---|---|
| **TransparEnCE** (`src/components/TransparencyPage.tsx`, `src/services/api.ts`) | Fell back to `INITIAL_TRANSPARENCY_REPORTS` (12 fabricated audits with invented PHP amounts like `PHP 184,250.00`, fake `100% satisfaction rating`, and fictional signatories such as *Engr. John Matthew Santos*, *Mark Anthony Reyes*, *Engr. Lourdes Bautista*, *Alyssa Nicole Tan*, *Patrick Daniel Cruz*, *Samantha Joy Perez*, *Christian Luke Flores*, *Gwen Marie Lim*, *Kenneth D. Morales*). | Removed production fallback to `INITIAL_TRANSPARENCY_REPORTS`. Empty tables now display an honest empty state until officers publish real reports. |
| **ECE-Share** (`src/components/EceSharePage.tsx`, `src/data/eceShareData.ts`, `src/services/api.ts`) | Fell back to 18 sample equipment items and a fabricated custodian (`Engr. Kenneth D. Morales`, `Room 302, ECE Laboratory & Tool Center`, `TODAY: Mon-Fri Duty Schedule`). | Removed production fallback to `INITIAL_ECE_SHARE_ITEMS`. Replaced fabricated `CURRENT_DUTY_OFFICER` default with honest pending values (`Not yet assigned`, `Schedule pending`, `ECE Laboratory, PUP Maragondon Campus`). |
| **E-Library** (`src/components/LibraryPage.tsx`, `src/components/SearchModal.tsx`) | Fell back to `INITIAL_LESSONS` (487 lines of fabricated lessons with fake `3.4 MB` file sizes and no real Google Drive links, opening an empty broken preview). | Removed production fallback to `INITIAL_LESSONS`. E-Library and Universal Search now index only live published Google Drive folders. |
| **Home Announcements & Features** (`src/App.tsx`, `src/components/Announcements.tsx`, `src/components/Features.tsx`, `src/services/api.ts`) | Fell back to `INITIAL_ANNOUNCEMENTS` (referencing PUP Manila's `CEA Amphitheater` and fake October/November 2026 dates) and `INITIAL_FEATURES`. `Announcements.tsx` also rendered literal `{ title: 'TITLE', content: 'content' }` wireframe text when empty. | Removed production fallbacks to `INITIAL_ANNOUNCEMENTS` / `INITIAL_FEATURES` and eliminated the literal `TITLE` / `content` wireframe fallback; replaced with clear, authentic empty states. |
| **Safe SpaECE Community Wall** (`src/components/SafeSpacePage.tsx`, `src/services/api.ts`) | Fell back to `INITIAL_VENT_MESSAGES` (3 fabricated student messages with fake timestamps `"2 hours ago"`, `"Yesterday"`, `"2 days ago"` and `"Lab 302"`). | Removed production fallback to `INITIAL_VENT_MESSAGES`; displays a warm, authentic empty state until real moderated student notes are approved. |
| **Admin Dashboard Overview** (`src/components/admin/AdminDashboardOverview.tsx`) | Contained a static "Cloud Infrastructure & Free-Tier Health Monitor" displaying hardcoded claims (`100% Free Tier Compliant`, outdated `10 Relational Tables`, unmeasured `>90% Scan Reduction`, static `2 GB/mo Safe` badge). | Replaced with a **Live Content Summary** computed directly from real Supabase records (TransparEnCE counts, ECE-Share available/borrowed counts, E-Library folders/files, and Audit Trail count). |
| **Form Input Placeholders** (`EceShareModal.tsx`, `AdminEceShareManager.tsx`, `AdminAboutManager.tsx`, `AdminUsersManager.tsx`) | Used fictional person names (`e.g. Juan Dela Cruz`, `e.g. Maria Santos`, `e.g. Engr. Kenneth D. Morales`). | Replaced with neutral, instructional placeholders (`Enter your full name`, `Borrower's full name`, `Officer full name`). |

> **Note on Dev/Reference Seed Files:** Static data files in `src/data/` (`mockData.ts`, `libraryData.ts`, `transparencyData.ts`, `eceShareData.ts`, `safeSpaceData.ts`) are no longer imported into public runtime views (except structural channel definitions and chapter metadata), ensuring zero fabricated records leak to visitors.

---

## 2. AI-Generated / Marketing Copy Rewritten & Emojis Removed

| File | Original Text / Pattern | Replaced With |
|---|---|---|
| `src/components/TransparencyPage.tsx` | *"TransparEnCE is our public commitment to zero fiscal opacity."* | *"TransparEnCE publishes accomplishment records, financial statements, and liquidation documents reviewed by JIECEP PUP-MC student auditors and faculty advisers."* |
| `src/components/SafeSpaceModal.tsx` | *"100% Confidential & Anti-Retaliation Protection — Handled via..."* | *"Submitted through JIECEP PUP Maragondon Campus Student Welfare Google Forms so personal details remain separate from the public website database."* |
| `src/components/admin/AdminFeaturedPostsManager.tsx` | *"Seamlessly feature Facebook and Instagram posts on the homepage carousel..."* | *"Manage Facebook and Instagram posts shown on the homepage carousel. Paste a public post URL to generate an embed or linked card."* |
| `src/components/SearchModal.tsx` | Hardcoded example keywords (`"Electronics"`, `"Calculus"`, `"Arduino"`, `"Audit"`). | *"Try a different keyword or browse sections from the navigation menu."* |
| `src/components/admin/AdminEceShareManager.tsx` | Status dropdown emojis (`🟢 Available`, `🟡 Borrowed`, `🔴 Maintenance`). | Clean labels (`Available`, `Borrowed`, `Maintenance`) styled by existing status classes. |
| `src/components/admin/AdminSafeSpaceManager.tsx` | Mood dropdown emojis (`Encouraging 🌟`, `Grateful 🙏`, `Constructive 💡`, `Inspiring 🚀`). | Clean labels (`Encouraging`, `Grateful`, `Constructive`, `Inspiring`). |

---

## 3. Visual Placeholders & Decorative Icons Refined

- **Replaced Generic Green-Hills Wireframe Art (`src/components/LandscapeThumbnail.tsx`, `src/components/SectionModal.tsx`, `src/components/LibraryPage.tsx`, `src/components/admin/AdminFeaturedPostsManager.tsx`):**
  - Replaced the generic sky-and-green-hills cartoon placeholder SVG and `.landscape-sun-cloud` / `.landscape-hills` wireframe divs with an intentional **JIECEP PUP-MC branded cover** (deep navy gradient, subtle PCB circuit trace geometry, and the official `/LogoJIECEP.png` emblem).
  - Replaced the placeholder preview label `"ECENTRAL LANDSCAPE"` with `"JIECEP PUP-MC COVER"`.
- **Replaced Decorative `Sparkles` Icons:**
  - `src/components/SafeSpacePage.tsx`: Replaced `Sparkles` with `MessageCircle` (Discord lounge) and `Heart` (Community Encouragement Wall).
  - `src/components/admin/AdminAnnouncementsManager.tsx`: Replaced `Sparkles` modal icon with `Megaphone`.
  - `src/components/admin/AdminSafeSpaceManager.tsx`: Replaced `Sparkles` with `Heart`.

---

## 4. Nonfunctional / Misleading Links Fixed

- **Generic Bare Social Media Links (`src/components/AboutPage.tsx`, `src/components/SafeSpacePage.tsx`):**
  - Previously, when the chapter's real Facebook or Instagram page URLs had not yet been configured in Website Settings, buttons linked to bare `https://facebook.com` or `https://instagram.com` homepages.
  - `AboutPage.tsx` now renders Facebook and Instagram contact pills as non-clickable informational handles until real page URLs (with page path/slug) are saved in **Admin → Website Settings**.
  - `SafeSpacePage.tsx` now checks for real configured Facebook page URLs instead of opening `https://facebook.com`, falling back cleanly to the Safe SpaECE contact modal if unconfigured.

---

## 5. Missing Information & Assets Requiring Owner Input (JIECEP PUP-MC)

These items were **intentionally not fabricated** and should be entered by JIECEP PUP-MC officers in the Admin Portal (`/#admin`):

1. **Official Social Media Page URLs** (*Admin → Website Settings / About Us*):
   - Full official Facebook Page URL (currently default placeholder `https://facebook.com`).
   - Full official Instagram profile URL (currently default placeholder `https://instagram.com`).
2. **External Welfare & Community Links** (*Admin → Website Settings / Safe SpaECE Desk*):
   - Official Safe SpaECE Confidential Google Form URL.
   - Optional NGL inbox URL and official Discord server invite URL.
   - Optional ECE-Share Google Form fallback URLs (in-app Borrow Request already works directly via Supabase).
3. **Real Executive Officers & Committee Roster** (*Admin → About Us & Officers*):
   - Actual A.Y. 2026–2027 Executive Officers, Committee Heads, and their real photos (currently empty state until added).
4. **Live Chapter Content** (*Admin Portal*):
   - Real chapter announcements, featured Facebook/Instagram post URLs, shared Google Drive E-Library folders, certified TransparEnCE PDFs, real ECE-Share laboratory inventory (via Excel/CSV import or Quick Add), and the active laboratory custodian schedule.
5. **Existing Supabase Seed Rows (Manual Check):**
   - If the initial SQL seed (`20261115_init_ecentral_cms.sql`) inserted sample records into your live Supabase tables (such as sample announcements, sample custodian, or sample items), review and delete/replace those rows inside **Admin Portal** so only authentic PUP-MC records remain published.

---

## 6. Intentionally Preserved Elements

- Official JIECEP PUP-MC branding, motto (*"ONE ORGANIZATION. ONE PROFESSION. ONE FAMILY"*), Mission & Vision text, dark (`#041566`) / light (`#1b88c5`) glassmorphic design system, and official logo assets (`LogoJIECEP.png`, `JIECEPGraduationCapLogo.png`, `favicon.png`).
- All working public & admin features, Supabase RLS/Auth security, Google Drive API v3 E-Library preview, TransparEnCE PDF preview, ECE-Share auto-stock Borrow/Return Desk & Excel/CSV engine, and the 22-test Vitest automated suite.

---

## 7. Verification Summary

- `npm test` (Vitest) — **22/22 passed**
- `npx tsc --noEmit` (`tsconfig.app.json` + `tsconfig.node.json`) — **0 errors**
- `npm run lint` (`oxlint`) — **0 warnings, 0 errors**
- `npm run build` (`tsc -b && vite build`) — **Clean production build** (and removing unused `INITIAL_*` runtime imports further trimmed lazy chunk size)
