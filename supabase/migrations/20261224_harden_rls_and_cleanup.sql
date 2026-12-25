-- =============================================================================
-- ECENTRAL 2.0: RLS HARDENING, MODERATION GATE & PUP-MC STANDARDIZATION
-- Migration: 20261224_harden_rls_and_cleanup.sql
--
-- PURPOSE:
-- 1. Restrict Supabase Storage ('ecentral-media') INSERT/UPDATE/DELETE to
--    verified admins (public.is_admin()) instead of any authenticated user.
-- 2. Enforce moderation gate on public.safe_space_vents so public submissions
--    always enter as 'pending' and require officer approval before publishing.
-- 3. Align public.site_settings write policy with Admin Editor content roles
--    (while keeping public.admin_users strictly restricted to super_admin).
-- 4. Standardize search_path on SECURITY DEFINER functions for PostgreSQL safety.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. HARDEN SECURITY DEFINER FUNCTIONS (Fix mutable search_path)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE LOWER(TRIM(email)) = LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', '')))
      AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE LOWER(TRIM(email)) = LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', '')))
      AND role = 'super_admin'
      AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

-- Allow any authenticated user to read ONLY their own row in admin_users for allowlist verification
DROP POLICY IF EXISTS "Users can view own admin record" ON public.admin_users;
CREATE POLICY "Users can view own admin record"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (LOWER(TRIM(email)) = LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))));

CREATE OR REPLACE FUNCTION public.prune_activity_logs()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM public.activity_logs
  WHERE id NOT IN (
    SELECT id FROM public.activity_logs
    ORDER BY created_at DESC
    LIMIT 200
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- -----------------------------------------------------------------------------
-- 2. HARDEN SUPABASE STORAGE ('ecentral-media') POLICIES
-- Only active rows in public.admin_users may upload, overwrite, or delete media.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Allow Authenticated Officers to Upload Media" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload ecentral-media" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update ecentral-media" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete ecentral-media" ON storage.objects;

CREATE POLICY "Admins can upload ecentral-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'ecentral-media'
    AND public.is_admin()
  );

CREATE POLICY "Admins can update ecentral-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'ecentral-media'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'ecentral-media'
    AND public.is_admin()
  );

CREATE POLICY "Admins can delete ecentral-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'ecentral-media'
    AND public.is_admin()
  );

-- -----------------------------------------------------------------------------
-- 3. ENFORCE MODERATION GATE ON PUBLIC SAFE SPACE VENTS
-- Prevents unauthenticated visitors from publishing spam directly to the wall.
-- -----------------------------------------------------------------------------
ALTER TABLE public.safe_space_vents
  ALTER COLUMN status SET DEFAULT 'pending';

DROP POLICY IF EXISTS "Public can submit vents" ON public.safe_space_vents;

CREATE POLICY "Public can submit pending vents"
  ON public.safe_space_vents FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND LENGTH(TRIM(message)) BETWEEN 3 AND 1000
  );

-- -----------------------------------------------------------------------------
-- 4. ALIGN SITE_SETTINGS WRITE POLICY FOR AUTHORIZED OFFICERS
-- Allows active admins/editors to manage banner, contacts, and form/Discord URLs
-- while keeping public.admin_users strictly super_admin-only.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Super Admins can update site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can update site settings" ON public.site_settings;

CREATE POLICY "Admins can update site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. EXPLICIT TABLE-LEVEL GRANTS FOR SUPABASE 'anon' AND 'authenticated' ROLES
-- PostgreSQL enforces table-level GRANTs before evaluating RLS policies.
-- RLS policies still strictly enforce public-read, pending-vent, and is_admin().
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Public-readable CMS tables (anon = SELECT only; authenticated = CRUD gated by RLS is_admin())
GRANT SELECT ON
  public.announcements,
  public.featured_posts,
  public.library_folders,
  public.transparency_records,
  public.eceshare_items,
  public.eceshare_duty_officers,
  public.safe_space_channels,
  public.organization_info,
  public.officers,
  public.site_settings
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.announcements,
  public.featured_posts,
  public.library_folders,
  public.transparency_records,
  public.eceshare_items,
  public.eceshare_duty_officers,
  public.safe_space_channels,
  public.organization_info,
  public.officers,
  public.site_settings
TO authenticated;

-- Safe SpaECE vents: anon can view published + submit pending (enforced by RLS)
GRANT SELECT, INSERT ON public.safe_space_vents TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.safe_space_vents TO authenticated;

-- Admin-only tables: zero anon access; authenticated gated by RLS (is_admin / is_super_admin)
REVOKE ALL ON public.admin_users FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_users TO authenticated;

REVOKE ALL ON public.activity_logs FROM anon;
GRANT SELECT, INSERT ON public.activity_logs TO authenticated;

-- Allow authenticated sessions to invoke RLS helper functions
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;
