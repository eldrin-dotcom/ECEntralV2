# Implementation Plan: ECENTRAL 2.0 Admin Dashboard & Features

## Overview
We are building a robust, native Content Management System (CMS) and borrowing portal for the ECE student organization. The system replaces a fragmented Google Sheets/Forms architecture with a unified Supabase backend. It features a protected Admin Dashboard for officers to manage announcements, team members, site settings, and the ECEshare equipment inventory. The public-facing site, built with Astro and React, will consume this data in real-time, providing students with seamless access to the e-library and equipment borrowing.

## Architecture Decisions
- **Backend:** Supabase (PostgreSQL + Auth + Storage). Chosen because it is already installed in the project, provides real-time updates for ECEshare, and offers a much better developer/admin experience than hacking Google Apps Script.
- **Frontend Framework:** Astro for static/server-rendered speed, with React components for interactive elements (forms, admin dashboard panels).
- **Authentication:** Supabase Google OAuth, restricted to a whitelist of officer emails to prevent student access to the `/admin` routes.
- **File Storage (Officers):** Supabase Storage for profile pictures (easier UI integration than Google Drive).
- **File Storage (Library):** Google Drive, with folder links stored in the `site_settings` table to be rendered on the frontend.
- **State Management (ECEshare):** Fully native. Borrowing updates the database in real-time. Returns are handled manually by officers via the dashboard to ensure physical accountability.

## Task List

### Phase 1: Foundation & Authentication
- [ ] Task 1: Initialize Supabase Client & Environment
- [ ] Task 2: Setup Admin Layout & Protected Route Middleware
- [ ] Task 3: Implement Google Login for Officers

### Checkpoint: Foundation
- [ ] App builds successfully
- [ ] Navigating to `/admin` without logging in redirects to login/home
- [ ] Logging in with an authorized Google account grants access to a blank dashboard

### Phase 2: Core CMS (Settings & Announcements)
- [ ] Task 4: Build Site Settings Admin Panel
- [ ] Task 5: Integrate Site Settings into Public Homepage
- [ ] Task 6: Build Announcements Admin Panel (CRUD)
- [ ] Task 7: Integrate Announcements into Public Homepage

### Checkpoint: Core CMS
- [ ] Officers can update mission/socials, and changes reflect immediately on the homepage.
- [ ] Officers can post/delete announcements, visible on the homepage.

### Phase 3: Team Management
- [ ] Task 8: Setup Supabase Storage Bucket for Officer Photos
- [ ] Task 9: Build Team Management Admin Panel (Upload photo, add details)
- [ ] Task 10: Build Public "About" Page displaying Officers

### Phase 4: ECEshare Borrowing System (The Engine)
- [ ] Task 11: Build ECEshare Inventory Admin Panel (Add/Remove items)
- [ ] Task 12: Build Public ECEshare Page (Display available/borrowed items)
- [ ] Task 13: Implement Public Borrowing Form (React component updating DB state)
- [ ] Task 14: Build Active Borrows Admin Panel (Officers can mark items as returned)

### Checkpoint: ECEshare Complete
- [ ] Full end-to-end borrowing flow works: Student borrows -> Item goes Unavailable -> Officer marks returned -> Item becomes Available.

### Phase 5: Deployment & Polish
- [ ] Task 15: Configure Production Environment Variables (Vercel/Netlify)
- [ ] Task 16: Setup Supabase Production URL in Google Cloud Console (OAuth redirects)
- [ ] Task 17: Final QA and Performance Audit

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| Supabase RLS (Row Level Security) blocking public reads | High | Explicitly configure RLS policies in Supabase dashboard to allow public `SELECT` on inventory, announcements, etc., but restrict `INSERT/UPDATE/DELETE` to authenticated users. |
| Unauthorized students logging into the admin panel | Medium | Implement an `admins` table or hardcoded email whitelist in the auth flow to reject non-officer accounts. |
| Google Drive embed permissions | Low | Ensure the org's Google Drive folders are set to "Anyone with the link can view". |

## Open Questions
- What are the exact authorized officer email addresses for the whitelist?
- Where is the Astro project being deployed? (Vercel, Netlify, Cloudflare?)
