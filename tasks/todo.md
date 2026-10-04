## Task 1: Initialize Supabase Client & Environment
**Description:** Configure the environment variables and initialize the Supabase client utility in the Astro project so components can fetch data.
**Acceptance criteria:**
- [ ] `.env` file contains `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY`
- [ ] `src/lib/supabase.ts` exports a configured Supabase client
**Verification:**
- [ ] `npm run dev` starts without errors.
- [ ] Console logs no missing environment variable errors.
**Dependencies:** None
**Estimated scope:** XS (1-2 files)

## Task 2: Setup Admin Layout & Protected Route Middleware
**Description:** Create the base layout for the Admin Dashboard and secure it so only logged-in users can view it.
**Acceptance criteria:**
- [ ] `src/layouts/AdminLayout.astro` exists with a sidebar navigation.
- [ ] Visiting `/admin` checks for a valid Supabase auth session; if none, redirects to `/login`.
**Verification:**
- [ ] Navigating to `/admin` in the browser redirects to `/login`.
**Dependencies:** 1
**Estimated scope:** S (2-3 files)

## Task 3: Implement Google Login for Officers
**Description:** Create the login page with a "Sign in with Google" button and handle the OAuth redirect.
**Acceptance criteria:**
- [ ] `src/pages/login.astro` contains a React component for Supabase Google Login.
- [ ] Successful login redirects to `/admin`.
- [ ] Only authorized emails are allowed (via whitelist or Supabase trigger).
**Verification:**
- [ ] Clicking login authenticates via Google and grants access to `/admin`.
**Dependencies:** 2
**Estimated scope:** M (3-4 files)

## Task 4: Build Site Settings Admin Panel
**Description:** Build the UI in the admin dashboard to update the `site_settings` table (Mission, Vision, Social Links).
**Acceptance criteria:**
- [ ] `/admin/settings` exists.
- [ ] Form populates with current data from Supabase.
- [ ] Submitting the form updates row ID=1 in the `site_settings` table.
**Verification:**
- [ ] Changes made in the UI persist in the Supabase database.
**Dependencies:** 3
**Estimated scope:** S (2 files)

## Task 5: Integrate Site Settings into Public Homepage
**Description:** Connect the public Astro homepage to read mission, vision, and social links from Supabase instead of hardcoded text.
**Acceptance criteria:**
- [ ] `src/pages/index.astro` fetches data from `site_settings`.
- [ ] Social links are passed to the embed widgets.
**Verification:**
- [ ] Homepage displays the exact text saved via the Admin Settings panel.
**Dependencies:** 4
**Estimated scope:** S (2 files)

## Task 6: Build Announcements Admin Panel
**Description:** Create a page for officers to write, edit, and delete announcements.
**Acceptance criteria:**
- [ ] `/admin/announcements` displays a list of current announcements.
- [ ] Form exists to create a new announcement (Title, Content).
- [ ] Delete button removes announcements from the database.
**Verification:**
- [ ] CRUD operations work correctly in the UI and reflect in the DB.
**Dependencies:** 3
**Estimated scope:** M (3 files)

## Task 7: Integrate Announcements into Public Homepage
**Description:** Display the latest announcements on the public-facing homepage.
**Acceptance criteria:**
- [ ] Homepage fetches the 3-5 most recent announcements from Supabase.
- [ ] UI cleanly displays title, date, and content.
**Verification:**
- [ ] Posting an announcement in `/admin` immediately makes it visible on the homepage upon refresh.
**Dependencies:** 6
**Estimated scope:** S (1-2 files)

## Task 8: Setup Supabase Storage Bucket for Officer Photos
**Description:** Configure a public bucket in Supabase specifically for uploading officer headshots.
**Acceptance criteria:**
- [ ] A public bucket named `officer-photos` exists in Supabase.
- [ ] RLS policies allow public reading, but only authenticated users can insert/update.
**Verification:**
- [ ] Manual check in Supabase dashboard.
**Dependencies:** None
**Estimated scope:** XS (0 code files, Supabase UI only)

## Task 9: Build Team Management Admin Panel
**Description:** Build the UI for adding/removing officers and uploading their photos to the storage bucket.
**Acceptance criteria:**
- [ ] `/admin/team` allows adding a name, position, and uploading an image file.
- [ ] Form uploads image to bucket, gets public URL, and saves record to `officers` table.
- [ ] Ability to delete officers (which should also remove the image from storage).
**Verification:**
- [ ] Adding an officer successfully uploads the image and creates the DB record.
**Dependencies:** 3, 8
**Estimated scope:** M (3-4 files)

## Task 10: Build Public "About" Page displaying Officers
**Description:** Create the public-facing `/about` page to display the team roster.
**Acceptance criteria:**
- [ ] `/about` fetches from `officers` table ordered by `display_order`.
- [ ] Displays grid of photos, names, and positions.
**Verification:**
- [ ] About page visually matches the data added in the Admin Panel.
**Dependencies:** 9
**Estimated scope:** S (1-2 files)

## Task 11: Build ECEshare Inventory Admin Panel
**Description:** Create the management UI for the physical equipment inventory.
**Acceptance criteria:**
- [ ] `/admin/inventory` displays all items.
- [ ] Form to add new items (generates `item_code`, name, description).
- [ ] Ability to mark items as "Maintenance" or delete them.
**Verification:**
- [ ] Inventory list updates correctly.
**Dependencies:** 3
**Estimated scope:** M (3 files)

## Task 12: Build Public ECEshare Page
**Description:** Create the public `/eceshare` page showing the equipment library and its real-time status.
**Acceptance criteria:**
- [ ] Fetches all inventory items.
- [ ] Visually distinguishes between "Available", "Borrowed", and "Maintenance" items.
- [ ] "Available" items have a clickable "Borrow" button.
**Verification:**
- [ ] Status indicators accurately reflect the database.
**Dependencies:** 11
**Estimated scope:** S (2 files)

## Task 13: Implement Public Borrowing Form
**Description:** Build the interactive form modal where students claim an available item.
**Acceptance criteria:**
- [ ] Clicking "Borrow" opens a React modal asking for Name, Student ID, Email.
- [ ] Submitting the form:
  1. Updates `inventory.status` to 'Borrowed'
  2. Inserts a record into `borrow_logs`
- [ ] Handles race conditions (e.g., if item was borrowed by someone else mid-form).
**Verification:**
- [ ] Successful submission updates the UI to show the item is unavailable instantly.
**Dependencies:** 12
**Estimated scope:** M (3-4 files)

## Task 14: Build Active Borrows Admin Panel
**Description:** Create the interface for officers to see who has what, and process physical returns.
**Acceptance criteria:**
- [ ] `/admin/borrows` displays a table of all items currently `Borrowed`, with borrower details.
- [ ] "Mark Returned" button updates `borrow_logs.status` to 'Returned', sets `returned_at` timestamp, and updates `inventory.status` back to 'Available'.
**Verification:**
- [ ] Processing a return clears it from the active list and makes the item available on the public page again.
**Dependencies:** 13
**Estimated scope:** M (3 files)

## Task 15 & 16: Deployment Configuration
**Description:** Prepare the app for production deployment.
**Acceptance criteria:**
- [ ] Configure `PUBLIC_SITE_URL` in environment.
- [ ] Add production URL to Supabase Auth Redirect Allow List.
**Verification:**
- [ ] Google Login works on the live production domain.
**Dependencies:** All previous tasks
**Estimated scope:** S
