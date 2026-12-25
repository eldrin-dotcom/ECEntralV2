-- =============================================================================
-- ECENTRAL 2.0: SUPABASE FREE TIER OPTIMIZATIONS & GOOGLE DRIVE INTEGRATION
-- Migration: 20261115_optimize_free_tier.sql
--
-- PURPOSE:
-- 1. Accelerate high-frequency public queries with composite multi-column indexes.
-- 2. Cap storage consumption on PostgreSQL (Free Tier: 500 MB) with automated
--    log pruning triggers (caps public.activity_logs at 200 entries).
-- 3. Enforce Supabase Storage bucket policy on 'ecentral-media' to prevent
--    uploading large educational files directly into Supabase (offloaded to Google Drive).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. HIGH-SPEED COMPOSITE INDEXES FOR FILTERING + SORTING
-- Eliminates costly table scans for public visitors and slashes database compute/egress.
-- -----------------------------------------------------------------------------

-- Announcements (status = 'published' ORDER BY created_at DESC)
CREATE INDEX IF NOT EXISTS idx_announcements_pub_created 
  ON public.announcements(status, created_at DESC);

-- Featured Social Media Posts (status = 'published' ORDER BY display_order ASC)
CREATE INDEX IF NOT EXISTS idx_featured_posts_pub_order 
  ON public.featured_posts(status, display_order ASC);

-- Library Folders (status = 'published' ORDER BY display_order ASC)
CREATE INDEX IF NOT EXISTS idx_library_folders_pub_order 
  ON public.library_folders(status, display_order ASC);

-- Transparency Records (status = 'published' ORDER BY display_order ASC)
CREATE INDEX IF NOT EXISTS idx_transparency_pub_order 
  ON public.transparency_records(status, display_order ASC);

-- ECE-Share Inventory Items (status = 'published' ORDER BY display_order ASC)
CREATE INDEX IF NOT EXISTS idx_eceshare_pub_order 
  ON public.eceshare_items(status, display_order ASC);

-- Officers Directory (unit, is_active, display_order ASC)
CREATE INDEX IF NOT EXISTS idx_officers_active_order 
  ON public.officers(unit, is_active, display_order ASC);


-- -----------------------------------------------------------------------------
-- 2. ACTIVITY LOG PRUNING FUNCTION & TRIGGER
-- Prevents unbounded table growth in public.activity_logs.
-- Keeps the latest 200 activity records, automatically purging older rows.
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.prune_activity_logs()
RETURNS TRIGGER AS $$
BEGIN
  -- If total rows exceed 200, delete oldest records past the top 200
  DELETE FROM public.activity_logs
  WHERE id NOT IN (
    SELECT id FROM public.activity_logs
    ORDER BY created_at DESC
    LIMIT 200
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if already exists and recreate
DROP TRIGGER IF EXISTS trigger_prune_activity_logs ON public.activity_logs;

CREATE TRIGGER trigger_prune_activity_logs
  AFTER INSERT ON public.activity_logs
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.prune_activity_logs();


-- -----------------------------------------------------------------------------
-- 3. SUPABASE STORAGE BUCKET OPTIMIZATIONS ('ecentral-media')
-- Max file size: 5 MB (Strictly for optimized web assets & portraits).
-- All course modules, reviewers, PDFs > 5MB are directed to Google Drive.
-- -----------------------------------------------------------------------------

-- Ensure bucket exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ecentral-media',
  'ecentral-media',
  true,
  5242880, -- 5 MB in bytes
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'image/gif',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'image/gif',
    'application/pdf'
  ];

-- Storage RLS: Public read access
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
      AND tablename = 'objects' 
      AND policyname = 'Public Access for ecentral-media'
  ) THEN
    CREATE POLICY "Public Access for ecentral-media"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'ecentral-media');
  END IF;
END $$;

-- Storage RLS: Authenticated Officer Upload Access
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
      AND tablename = 'objects' 
      AND policyname = 'Allow Authenticated Officers to Upload Media'
  ) THEN
    CREATE POLICY "Allow Authenticated Officers to Upload Media"
      ON storage.objects FOR INSERT
      WITH CHECK (
        bucket_id = 'ecentral-media' 
        AND auth.role() = 'authenticated'
      );
  END IF;
END $$;

