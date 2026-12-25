-- =============================================================================
-- ECENTRAL 2.0: ECE-SHARE STOCK AVAILABILITY & BORROW/RETURN LOAN LEDGER
-- Migration: 20261225_eceshare_loans_and_stock.sql
--
-- PURPOSE:
-- 1. Add real-time `available_quantity` tracking to `public.eceshare_items` so
--    multi-unit apparatus automatically updates availability on borrow/return.
-- 2. Create `public.eceshare_loans` to log student borrow requests, officer
--    approvals/releases, walk-in loans, and equipment returns.
-- 3. Enforce strict RLS (public can submit pending requests only; zero public
--    SELECT to protect student PII; full officer management via is_admin()).
-- 4. Grant explicit PostgreSQL table privileges for `anon` and `authenticated`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. ADD `available_quantity` TO `public.eceshare_items`
-- -----------------------------------------------------------------------------
ALTER TABLE public.eceshare_items
  ADD COLUMN IF NOT EXISTS available_quantity INTEGER;

-- Backfill existing records cleanly based on their current status & quantity
UPDATE public.eceshare_items
SET available_quantity = CASE
  WHEN status = 'available' THEN GREATEST(COALESCE(quantity, 1), 1)
  ELSE 0
END
WHERE available_quantity IS NULL;

ALTER TABLE public.eceshare_items
  ALTER COLUMN available_quantity SET DEFAULT 1,
  ALTER COLUMN available_quantity SET NOT NULL;

ALTER TABLE public.eceshare_items
  DROP CONSTRAINT IF EXISTS eceshare_items_available_qty_check;

ALTER TABLE public.eceshare_items
  ADD CONSTRAINT eceshare_items_available_qty_check
  CHECK (available_quantity >= 0);

-- -----------------------------------------------------------------------------
-- 2. CREATE `public.eceshare_loans` (Borrow & Return Ledger)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eceshare_loans (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES public.eceshare_items(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  item_code TEXT NOT NULL,
  borrower_name TEXT NOT NULL,
  student_number TEXT NOT NULL,
  borrower_email TEXT,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  purpose TEXT,
  expected_return_date TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'borrowed', 'returned', 'rejected')),
  approved_by TEXT,
  borrowed_at TIMESTAMPTZ,
  returned_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eceshare_loans_status
  ON public.eceshare_loans (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_eceshare_loans_item
  ON public.eceshare_loans (item_id, status);

-- -----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS) FOR `public.eceshare_loans`
-- Protects student numbers & emails: public can ONLY insert pending requests.
-- Only verified JIECEP officers (`public.is_admin()`) can view/approve/return.
-- -----------------------------------------------------------------------------
ALTER TABLE public.eceshare_loans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit pending borrow requests" ON public.eceshare_loans;
DROP POLICY IF EXISTS "Admins can manage eceshare loans" ON public.eceshare_loans;

CREATE POLICY "Public can submit pending borrow requests"
  ON public.eceshare_loans FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND quantity >= 1
    AND LENGTH(TRIM(borrower_name)) BETWEEN 2 AND 120
    AND LENGTH(TRIM(student_number)) BETWEEN 4 AND 40
  );

CREATE POLICY "Admins can manage eceshare loans"
  ON public.eceshare_loans FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. EXPLICIT TABLE-LEVEL GRANTS FOR SUPABASE ROLES
-- Required alongside RLS so PostgREST requests do not fail with 42501.
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Public students can submit borrow requests (INSERT only; zero SELECT on PII)
REVOKE ALL ON public.eceshare_loans FROM anon;
GRANT INSERT ON public.eceshare_loans TO anon;

-- Authenticated officers (and authenticated borrowers) — strictly gated by RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eceshare_loans TO authenticated;
