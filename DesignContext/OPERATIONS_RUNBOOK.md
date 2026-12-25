# ECENTRAL 2.0 — Officer Operations & Deployment Runbook

> **Organization:** Junior Institute of Electronics Engineers of the Philippines (JIECEP) — **PUP Maragondon Campus (PUP-MC)**  
> **Official Email:** `pupmbjiecep@gmail.com`  
> **Stack:** Vercel (Static SPA) + Supabase (PostgreSQL, Email/Password Auth, `ecentral-media` Storage) + Google Drive API v3

---

## 1. Vercel Production Deployment Checklist

1. Connect the repository in **Vercel → Add New Project**.
2. Keep the default Vite settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add these **Environment Variables** in **Vercel → Project Settings → Environment Variables** — set **Type = `Config`** (NOT `Secret`, because `VITE_*` client keys are intentionally embedded in the browser bundle and protected by Supabase RLS / Google Cloud HTTP referrer restrictions):
   - `VITE_SUPABASE_URL` — your Supabase Project URL (`https://<project-ref>.supabase.co`)
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — your Supabase Publishable key (`sb_publishable_...`)
   - `VITE_GOOGLE_DRIVE_API_KEY` — your Google Cloud API key restricted to **Google Drive API** + your Vercel domain (`https://*.vercel.app/*` and custom domain)
4. **Never** add `sb_secret_` or `service_role` keys to Vercel or `.env`.
5. Deploy and verify the production HTTPS URL loads cleanly with zero console errors.

---

## 2. Database Migrations Checklist (Supabase SQL Editor)

Ensure all 4 migrations in `supabase/migrations/` have been executed in order on the production Supabase project:

1. `20261115_init_ecentral_cms.sql` — Base 13 tables, RLS policies, initial seed data.
2. `20261115_optimize_free_tier.sql` — Composite indexes, 200-row activity log pruning trigger, `ecentral-media` bucket.
3. `20261224_harden_rls_and_cleanup.sql` — Admin-only Storage RLS, pending vent moderation gate, `search_path` hardening, explicit PostgreSQL `GRANT`s.
4. `20261225_eceshare_loans_and_stock.sql` — Real-time `available_quantity` tracking + `eceshare_loans` Borrow & Return Ledger with strict PII RLS and explicit `GRANT`s.

---

## 3. Officer Onboarding & Term Handover (Admin Access)

Public sign-ups MUST remain **disabled** in **Supabase → Authentication → Sign In / Providers → Email** (`Allow new users to sign up = OFF`).

### Adding a New Officer
1. **Create Login Credentials:** Go to **Supabase → Authentication → Users → Add User → Create new user**. Enter the officer's email + temporary password, and check **Auto Confirm User**.
2. **Authorize in ECENTRAL:** Sign in to `/#admin` as a **Super Admin** → open **Officer Access** → click **Authorize New Officer** → enter the exact same email, name, and role (`Super Admin` or `Admin / Editor`).
3. Ask the officer to sign in at `https://<your-domain>/#admin`.

### Revoking a Graduating / Former Officer
1. Open `/#admin` → **Officer Access** → deactivate or revoke the officer's row (takes effect immediately via Supabase RLS `is_admin()`).
2. Also delete or ban the user in **Supabase → Authentication → Users** so their credentials can no longer sign in.

---

## 4. Day-to-Day Officer Workflows

### E-Library (Google Drive)
- Host all course folders inside a **shared chapter Google account** (e.g., `pupmbjiecep@gmail.com`) — never a personal student Drive that may be deleted after graduation.
- Share each subject folder as **General Access → Anyone with the link (Viewer)**.
- Paste the folder URL in **Admin → E-Library G-Drive**, click **Verify & Fetch**, assign Year Level / Semester / Subject, and publish.
- Whenever new PDFs or slides are uploaded to Google Drive, click **Sync Drive** in Admin to refresh the live catalog.
- Removing a folder from ECENTRAL only removes the website link; original Google Drive files are never deleted.

### ECE-Share Inventory & Borrow/Return Desk
- **Bulk Import:** Click **Import Excel / CSV** to upload your existing `.xlsx` or `.csv` equipment sheet (or click **Download Blank Template**). Matching Asset Codes update existing rows without creating duplicates.
- **Fast Entry:** Use the **Quick Add** bar above the table to add equipment in one line, or use `-` / `+` buttons to adjust available units.
- **Student Requests & Returns:**
  1. Student submits a borrow request on the public **ECE-Share** page (appears under **Borrow & Return Desk → Pending Requests**).
  2. Officer verifies student ID and clicks **Approve & Release** → public available stock automatically decreases.
  3. For in-person borrows, click **Log Walk-In Borrow** → releases immediately and decreases live stock.
  4. When equipment is returned, click **Mark Returned** → public available stock automatically restores.
- **Semester Backup:** Click **Export Excel** (Inventory) and **Export Loan Log** (Borrow/Return History) at the end of every semester and archive the `.xlsx` files in the chapter Google Drive.

### Featured Social Posts & Announcements
- **Announcements:** Create draft → preview → upload optional WebP cover image → publish.
- **Featured Social Posts:** Paste a public Facebook or Instagram post URL → click **Inspect Link** → optionally upload a WebP cover image → publish & reorder with up/down arrows.

### Safe SpaECE Moderation
- Student anonymous encouragement notes enter as **`pending`** and never appear publicly until an officer clicks **Approve** in **Admin → Safe SpaECE Desk**.

---

## 5. Free-Tier Monitoring & Backup Routine

- **Supabase Free Tier Limits:** 500 MB database, 1 GB Storage (`ecentral-media`), 2 GB/month egress.
  - All uploaded images are automatically compressed to WebP before upload.
  - Activity logs auto-prune to the latest 200 entries via database trigger.
  - Keep heavy academic PDFs on **Google Drive**, not Supabase Storage.
- **Monthly Check:** Review **Supabase → Project Settings → Usage** and export ECE-Share inventory/loan `.xlsx` snapshots to Google Drive.
- **Security Maintenance:** Run `npm audit --omit=dev` periodically on a local developer machine and keep `@supabase/supabase-js` and `vite` updated.
