-- =============================================================================
-- ECENTRAL COMPLETE CMS DATABASE SCHEMA & SEED MIGRATION
-- Polytechnic University of the Philippines - Maragondon Campus
-- Junior Institute of Electronics Engineers of the Philippines (JIECEP)
-- =============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. ADMIN USERS TABLE & ALLOWLIST
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'admin_editor' CHECK (role IN ('super_admin', 'admin_editor')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper security functions for RLS checks
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE LOWER(email) = LOWER(auth.jwt() ->> 'email')
      AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE LOWER(email) = LOWER(auth.jwt() ->> 'email')
      AND role = 'super_admin'
      AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -----------------------------------------------------------------------------
-- 2. ANNOUNCEMENTS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT,
  description TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  category TEXT DEFAULT 'General',
  urgent BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  author_name TEXT,
  author_email TEXT,
  author_avatar TEXT,
  date TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- -----------------------------------------------------------------------------
-- 3. FEATURED SOCIAL MEDIA POSTS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.featured_posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  image_url TEXT,
  category TEXT,
  link TEXT,
  original_url TEXT,
  platform TEXT CHECK (platform IN ('facebook', 'instagram', 'custom')),
  post_id TEXT,
  embed_html TEXT,
  display_title TEXT,
  caption TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  author_name TEXT,
  author_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. E-LIBRARY FOLDERS & RESOURCES TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.library_folders (
  id TEXT PRIMARY KEY,
  drive_folder_id TEXT NOT NULL,
  original_url TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  subject_code TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  year_level TEXT NOT NULL CHECK (year_level IN ('first', 'second', 'third', 'fourth')),
  semester TEXT NOT NULL CHECK (semester IN ('first', 'second')),
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  files JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_synced_at TIMESTAMPTZ,
  author_name TEXT,
  author_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 5. TRANSPARENCY REPORTS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transparency_records (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('accomplishment', 'financial')),
  title TEXT NOT NULL,
  period TEXT NOT NULL,
  date TEXT NOT NULL,
  summary TEXT NOT NULL,
  amount TEXT,
  signatories JSONB NOT NULL DEFAULT '[]'::jsonb,
  pdf_size TEXT,
  pdf_url TEXT,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 6. ECE-SHARE INVENTORY TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eceshare_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'borrowed', 'maintenance')),
  description TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  specs JSONB NOT NULL DEFAULT '[]'::jsonb,
  location TEXT,
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Duty Custodian / Laboratory Officer Schedule
CREATE TABLE IF NOT EXISTS public.eceshare_duty_officers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  year_level TEXT NOT NULL,
  duty_date TEXT NOT NULL,
  hours TEXT NOT NULL,
  location TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 7. SAFE SPACE CONTENT & CHANNELS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.safe_space_channels (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  action_text TEXT NOT NULL,
  type TEXT NOT NULL,
  link_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Anonymous Community Encouragement Vents Board
CREATE TABLE IF NOT EXISTS public.safe_space_vents (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  message TEXT NOT NULL,
  date TEXT NOT NULL,
  mood TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('pending', 'published', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 8. ABOUT US & ORGANIZATION PROFILE TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organization_info (
  id TEXT PRIMARY KEY DEFAULT 'main',
  org_name_line1 TEXT NOT NULL,
  org_highlight TEXT NOT NULL,
  org_chapter TEXT NOT NULL,
  motto TEXT NOT NULL,
  mission TEXT NOT NULL,
  vision TEXT NOT NULL,
  officers_term TEXT NOT NULL,
  committee_term TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Officers Directory
CREATE TABLE IF NOT EXISTS public.officers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  unit TEXT NOT NULL CHECK (unit IN ('executive', 'committee')),
  committee_name TEXT,
  image_url TEXT,
  term TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 9. WEBSITE GLOBAL SETTINGS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'global',
  site_name TEXT NOT NULL DEFAULT 'ECENTRAL',
  logo_url TEXT NOT NULL DEFAULT '/LogoJIECEP.png',
  favicon_url TEXT,
  footer_text TEXT NOT NULL DEFAULT 'Junior Institute of Electronics Engineers of the Philippines - PUP Maragondon Branch',
  announcement_banner TEXT,
  is_banner_active BOOLEAN NOT NULL DEFAULT false,
  email TEXT NOT NULL DEFAULT 'pupmbjiecep@gmail.com',
  facebook_name TEXT NOT NULL DEFAULT 'Junior Institute of Electronics Engineers of the Philippines - PUP MC',
  facebook_url TEXT NOT NULL DEFAULT 'https://facebook.com',
  instagram_name TEXT NOT NULL DEFAULT 'JIECEP - PUPMC',
  instagram_url TEXT NOT NULL DEFAULT 'https://instagram.com',
  borrow_form_url TEXT DEFAULT 'https://forms.google.com',
  return_form_url TEXT DEFAULT 'https://forms.google.com',
  safe_space_form_url TEXT DEFAULT 'https://forms.google.com',
  ngl_url TEXT DEFAULT 'https://ngl.link',
  discord_url TEXT DEFAULT 'https://discord.gg',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 10. ADMINISTRATIVE ACTIVITY LOGS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  target_title TEXT NOT NULL,
  officer_name TEXT NOT NULL,
  officer_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for high-speed queries
CREATE INDEX IF NOT EXISTS idx_announcements_status ON public.announcements(status);
CREATE INDEX IF NOT EXISTS idx_featured_posts_status ON public.featured_posts(status);
CREATE INDEX IF NOT EXISTS idx_library_folders_status ON public.library_folders(status);
CREATE INDEX IF NOT EXISTS idx_transparency_type_status ON public.transparency_records(type, status);
CREATE INDEX IF NOT EXISTS idx_eceshare_status ON public.eceshare_items(status);
CREATE INDEX IF NOT EXISTS idx_officers_unit_active ON public.officers(unit, is_active);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

-- Enable RLS on every table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transparency_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eceshare_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eceshare_duty_officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safe_space_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safe_space_vents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 1. admin_users policies
CREATE POLICY "Admins can view admin_users"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Super Admins can manage admin_users"
  ON public.admin_users FOR ALL
  TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- 2. announcements policies (public reads published, admins manage all)
CREATE POLICY "Public can view published announcements"
  ON public.announcements FOR SELECT
  USING (status = 'published');

CREATE POLICY "Admins can view all announcements"
  ON public.announcements FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage announcements"
  ON public.announcements FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 3. featured_posts policies
CREATE POLICY "Public can view published features"
  ON public.featured_posts FOR SELECT
  USING (status = 'published');

CREATE POLICY "Admins can view all features"
  ON public.featured_posts FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage features"
  ON public.featured_posts FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 4. library_folders policies
CREATE POLICY "Public can view published folders"
  ON public.library_folders FOR SELECT
  USING (status = 'published');

CREATE POLICY "Admins can view all folders"
  ON public.library_folders FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage folders"
  ON public.library_folders FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 5. transparency_records policies
CREATE POLICY "Public can view published transparency"
  ON public.transparency_records FOR SELECT
  USING (status = 'published');

CREATE POLICY "Admins can view all transparency"
  ON public.transparency_records FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage transparency"
  ON public.transparency_records FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 6. eceshare policies
CREATE POLICY "Public can view eceshare items"
  ON public.eceshare_items FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage eceshare items"
  ON public.eceshare_items FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Public can view duty officers"
  ON public.eceshare_duty_officers FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage duty officers"
  ON public.eceshare_duty_officers FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 7. safe space policies
CREATE POLICY "Public can view active safe space channels"
  ON public.safe_space_channels FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage safe space channels"
  ON public.safe_space_channels FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Public can view published vents"
  ON public.safe_space_vents FOR SELECT
  USING (status = 'published');

CREATE POLICY "Public can submit vents"
  ON public.safe_space_vents FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can manage all vents"
  ON public.safe_space_vents FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 8. organization & officers policies
CREATE POLICY "Public can view org info"
  ON public.organization_info FOR SELECT
  USING (true);

CREATE POLICY "Admins can update org info"
  ON public.organization_info FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Public can view active officers"
  ON public.officers FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage officers"
  ON public.officers FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 9. site settings policies
CREATE POLICY "Public can view site settings"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Super Admins can update site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- 10. activity logs policies
CREATE POLICY "Admins can view activity logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can insert activity logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- =============================================================================
-- SEED DATA: INITIAL CONTENT & SUPER ADMIN BOOTSTRAP
-- =============================================================================

-- Bootstrap Super Admin Allowlist
INSERT INTO public.admin_users (email, name, role, is_active)
VALUES 
  ('pupmbjiecep@gmail.com', 'JIECEP Executive Council', 'super_admin', true),
  ('jiecep.pup.manila@gmail.com', 'JIECEP Head Officer', 'super_admin', true)
ON CONFLICT (email) DO NOTHING;

-- Initial Site Settings
INSERT INTO public.site_settings (
  id, site_name, logo_url, footer_text, announcement_banner, is_banner_active,
  email, facebook_name, facebook_url, instagram_name, instagram_url
)
VALUES (
  'global',
  'ECENTRAL',
  '/LogoJIECEP.png',
  'Junior Institute of Electronics Engineers of the Philippines - PUP Maragondon Branch',
  'WELCOME TO ECENTRAL 2.0 • THE OFFICIAL ACADEMIC & RESOURCE HUB OF JIECEP PUP-MC',
  true,
  'pupmbjiecep@gmail.com',
  'Junior Institute of Electronics Engineers of the Philippines - PUP MC',
  'https://facebook.com',
  'JIECEP - PUPMC',
  'https://instagram.com'
)
ON CONFLICT (id) DO NOTHING;

-- Initial Organization Profile
INSERT INTO public.organization_info (
  id, org_name_line1, org_highlight, org_chapter, motto, mission, vision, officers_term, committee_term
)
VALUES (
  'main',
  'JUNIOR INSTITUTE OF',
  'ELECTRONICS ENGINEERS',
  'OF THE PHILIPPINES-PUPMC',
  'ONE ORGANIZATION. ONE PROFESSION. ONE FAMILY',
  'To become a vital organization that will meet the responsive and inquisitive needs of every student taking up the field of Electronics Engineering and maintain the value of education to the fullest for the needs of society and involvement in it.',
  'The JUNIOR INSTITUTE OF ELECTRONICS ENGINEERS OF THE PHILIPPINES (JIECEP) is an official academic organization of POLYTECHNIC UNIVERSITY OF THE PHILIPPINES - Maragondon Campus (PUP-MC) that acts as the innovative domicile of every student of this field; to elate, to uplift, and to develop skills for future endeavors leading achievements to the related fields/career through quality experiences and education.',
  'A.Y. 2026-2027',
  'A.Y. 2026-2027'
)
ON CONFLICT (id) DO NOTHING;

-- Initial Duty Officer
INSERT INTO public.eceshare_duty_officers (
  id, name, role, year_level, duty_date, hours, location, is_active
)
VALUES (
  'duty-1',
  'Engr. Kenneth D. Morales',
  'Laboratory Custodian & Equipment Head',
  '4th Year ECE Officer',
  'TODAY: Mon-Fri Duty Schedule',
  '8:30 AM – 5:00 PM',
  'Room 302, ECE Laboratory & Tool Center',
  true
)
ON CONFLICT (id) DO NOTHING;

-- Initial Safe Space Channels
INSERT INTO public.safe_space_channels (id, title, description, icon_name, action_text, type, display_order, is_active)
VALUES
  ('channel-google-form', 'GOOGLE FORM', 'Submit a concern or suggestion through a structured form.', 'FileEdit', 'SUBMIT A CONCERN', 'google-form', 1, true),
  ('channel-ngl-anonymous', 'NGL - ANONYMOUS', 'Vent out or share your thoughts, anonymously.', 'MessageSquareText', 'SEND ANONYMOUSLY', 'ngl-anonymous', 2, true),
  ('channel-fb-page', 'JIECEP FB PAGE', 'Reach out directly for follow-ups, inquiries, or assistance.', 'Facebook', 'MESSAGE JIECEP', 'facebook', 3, true)
ON CONFLICT (id) DO NOTHING;

