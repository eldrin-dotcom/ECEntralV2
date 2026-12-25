import type {
  Announcement,
  FeatureItem,
  LibraryFolder,
  AdminUser,
  AdminMetrics,
  TransparencyReportItem,
  EceShareItem,
  EceShareLoan,
  DutyOfficer,
  SafeSpaceCategory,
  VentSubmission,
  OfficerRecord,
  OrgInfoRecord,
  SiteSettings,
  AdminUserRecord,
  AdminRoleType,
  AdminActivityLog,
  ItemStatus,
  SocialPlatform,
} from '../types';
import { CURRENT_DUTY_OFFICER } from '../data/eceShareData';
import { SAFE_SPACE_CHANNELS } from '../data/safeSpaceData';
import { ABOUT_DATA } from '../data/aboutData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  validateAndFetchDriveFolder,
  extractDriveFolderId,
} from './googleDriveService';
import { assertSafeOptionalUrl } from '../lib/sanitizeUrl';

const ADMIN_USER_KEY = 'ecentral_admin_user';

const SUPABASE_REQUIRED_ERROR =
  'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(SUPABASE_REQUIRED_ERROR);
  }
  return supabase;
}

export function setStoredUser(user: AdminUser): void {
  try {
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors in restricted mobile WebViews / private mode
  }
}

export function clearStoredSession(): void {
  try {
    localStorage.removeItem('ecentral_admin_session_token');
    localStorage.removeItem(ADMIN_USER_KEY);
  } catch {
    // Ignore storage errors in restricted mobile WebViews / private mode
  }
}

export function getStoredUser(): AdminUser | null {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// =============================================================================
// SUPABASE FREE TIER EGRESS CACHING (5-Minute sessionStorage TTL)
// =============================================================================
const CACHE_TTL_MS = 5 * 60 * 1000;

function getCachedData<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(`ecentral_cache_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
      return parsed.data as T;
    }
  } catch {
    // Ignore cache parse errors
  }
  return null;
}

function setCachedData<T>(key: string, data: T): void {
  try {
    sessionStorage.setItem(
      `ecentral_cache_${key}`,
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function invalidatePublicCache(): void {
  try {
    const keys = Object.keys(sessionStorage);
    for (const k of keys) {
      if (k.startsWith('ecentral_cache_')) {
        sessionStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore
  }
}

// =============================================================================
// AUTHENTICATION & ALLOWLIST VERIFICATION (Supabase Auth + RLS)
// =============================================================================

export interface SessionCheckResult {
  authenticated: boolean;
  user?: AdminUser;
  deniedEmail?: string;
  error?: string;
}

/**
 * Verifies the active Supabase session against public.admin_users.
 * Never falls back to localStorage — unverified or non-allowlisted sessions are signed out immediately.
 */
export async function checkSession(): Promise<SessionCheckResult> {
  if (!isSupabaseConfigured || !supabase) {
    clearStoredSession();
    return { authenticated: false };
  }

  try {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.user?.email) {
      clearStoredSession();
      return { authenticated: false };
    }

    const email = session.user.email.trim().toLowerCase();

    const { data: adminRecord, error: allowlistError } = await supabase
      .from('admin_users')
      .select('email, name, role, avatar_url, is_active')
      .ilike('email', email)
      .maybeSingle();

    if (allowlistError) {
      console.error('[ECENTRAL Auth] Failed to query public.admin_users:', allowlistError);
      clearStoredSession();
      return {
        authenticated: false,
        error: `Authorization check failed (${allowlistError.code || 'DB_ERROR'}): ${allowlistError.message}`,
      };
    }

    if (!adminRecord || !adminRecord.is_active) {
      // Authenticated account is NOT on the active officer allowlist
      await supabase.auth.signOut();
      clearStoredSession();
      return {
        authenticated: false,
        deniedEmail: session.user.email,
      };
    }

    const user: AdminUser = {
      email: adminRecord.email,
      name:
        adminRecord.name ||
        session.user.user_metadata?.full_name ||
        session.user.email.split('@')[0],
      picture: adminRecord.avatar_url || session.user.user_metadata?.avatar_url,
      role: adminRecord.role === 'super_admin' ? 'super_admin' : 'admin_editor',
    };

    setStoredUser(user);
    return { authenticated: true, user };
  } catch (err: any) {
    console.error('[ECENTRAL Auth] Unexpected error in checkSession:', err);
    clearStoredSession();
    return {
      authenticated: false,
      error: err?.message || 'Unexpected error verifying officer session.',
    };
  }
}

export async function logoutOfficer(): Promise<void> {
  try {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
  } finally {
    clearStoredSession();
  }
}

// =============================================================================
// 1. ANNOUNCEMENTS CMS
// =============================================================================

export async function fetchPublicAnnouncements(): Promise<Announcement[]> {
  const cached = getCachedData<Announcement[]>('announcements');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select(
          'id, title, slug, description, content, date, cover_image, category, urgent, status, author_name, author_email, published_at, created_at'
        )
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(25);

      if (!error && data) {
        const mapped = data.map(mapAnnouncementFromDb);
        setCachedData('announcements', mapped);
        return mapped;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch announcements:', e);
    }
  }

  return [];
}

export async function fetchAdminAnnouncements(): Promise<Announcement[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []).map(mapAnnouncementFromDb);
}

export async function createAnnouncement(data: Partial<Announcement>): Promise<Announcement> {
  const sb = requireSupabase();
  const current = getStoredUser();
  const id = data.id || `ann-${Date.now()}`;

  const dbPayload = {
    id,
    title: data.title?.trim(),
    slug: data.title
      ?.trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    description: data.description?.trim() || '',
    content: data.content?.trim(),
    cover_image: assertSafeOptionalUrl(data.coverImage, 'Cover Image URL', true) || null,
    category: data.category || 'General',
    urgent: Boolean(data.urgent),
    status: data.status || 'draft',
    author_name: current?.name || 'JIECEP Officer',
    author_email: current?.email || 'pupmbjiecep@gmail.com',
    date:
      data.date ||
      new Date()
        .toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })
        .toUpperCase(),
    published_at: data.status === 'published' ? new Date().toISOString() : null,
  };

  const { data: inserted, error } = await sb
    .from('announcements')
    .insert(dbPayload)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity(
    data.status === 'published' ? 'publish' : 'create',
    'announcements',
    data.title || id
  );
  return mapAnnouncementFromDb(inserted);
}

export async function updateAnnouncement(
  id: string,
  data: Partial<Announcement>
): Promise<Announcement> {
  const sb = requireSupabase();
  const dbPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.title !== undefined) dbPayload.title = data.title.trim();
  if (data.description !== undefined) dbPayload.description = data.description.trim();
  if (data.content !== undefined) dbPayload.content = data.content.trim();
  if (data.coverImage !== undefined) {
    dbPayload.cover_image = assertSafeOptionalUrl(data.coverImage, 'Cover Image URL', true) || null;
  }
  if (data.category !== undefined) dbPayload.category = data.category;
  if (data.urgent !== undefined) dbPayload.urgent = data.urgent;
  if (data.status !== undefined) {
    dbPayload.status = data.status;
    if (data.status === 'published') dbPayload.published_at = new Date().toISOString();
  }
  if (data.date !== undefined) dbPayload.date = data.date;

  const { data: updated, error } = await sb
    .from('announcements')
    .update(dbPayload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'announcements', data.title || updated.title || id);
  return mapAnnouncementFromDb(updated);
}

export async function toggleAnnouncementStatus(
  id: string,
  status: 'draft' | 'published'
): Promise<Announcement> {
  const updated = await updateAnnouncement(id, { status });
  await logActivity(status === 'published' ? 'publish' : 'unpublish', 'announcements', updated.title);
  return updated;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('announcements').delete().eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('delete', 'announcements', id);
}

function mapAnnouncementFromDb(r: any): Announcement {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    description: r.description,
    content: r.content,
    coverImage: r.cover_image,
    category: r.category,
    urgent: r.urgent,
    status: r.status,
    author: {
      name: r.author_name || 'Officer',
      email: r.author_email || 'pupmbjiecep@gmail.com',
      avatar: r.author_avatar,
    },
    date: r.date,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    publishedAt: r.published_at,
  };
}

// =============================================================================
// 2. FEATURED SOCIAL MEDIA POSTS CMS
// =============================================================================

export interface ParsedSocialLink {
  isValid: boolean;
  platform: SocialPlatform;
  postId?: string;
  originalUrl: string;
  embedUrl?: string;
  embedHtml?: string;
  suggestedTitle?: string;
  suggestedCategory?: string;
  previewThumbnail?: string;
}

/**
 * Validates and parses Facebook and Instagram post/reel URLs client-side.
 * Throws descriptive errors for malformed or unsupported URLs.
 */
export async function parseSocialMediaUrl(rawUrl: string): Promise<ParsedSocialLink> {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    throw new Error('Please enter a Facebook or Instagram post URL.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL format. Link must start with https:// or http://');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are allowed.');
  }

  const hostname = parsed.hostname.toLowerCase();

  // 1. Instagram post / reel / tv
  if (
    hostname === 'instagram.com' ||
    hostname === 'www.instagram.com' ||
    hostname.endsWith('.instagram.com')
  ) {
    const igMatch = parsed.pathname.match(/\/(p|reel|tv)\/([a-zA-Z0-9_-]+)/);
    if (!igMatch) {
      throw new Error(
        'Instagram link must point to a specific post or reel (e.g. https://www.instagram.com/p/SHORTCODE/).'
      );
    }

    const type = igMatch[1];
    const shortcode = igMatch[2];
    const cleanUrl = `https://www.instagram.com/${type}/${shortcode}/`;
    const embedUrl = `https://www.instagram.com/p/${shortcode}/embed/captioned/`;

    return {
      isValid: true,
      platform: 'instagram',
      postId: shortcode,
      originalUrl: cleanUrl,
      embedUrl,
      embedHtml: `<iframe src="${embedUrl}" width="100%" height="480" frameborder="0" scrolling="no" allowtransparency="true"></iframe>`,
      suggestedTitle: `JIECEP PUP-MC Instagram ${type === 'reel' ? 'Reel' : 'Highlight'}`,
      suggestedCategory: type === 'reel' ? 'Reel / Video' : 'General Highlight',
      previewThumbnail: undefined,
    };
  }

  // 2. Facebook post / reel / photo / permalink / watch
  if (
    hostname === 'facebook.com' ||
    hostname === 'www.facebook.com' ||
    hostname === 'm.facebook.com' ||
    hostname === 'fb.watch' ||
    hostname.endsWith('.facebook.com')
  ) {
    let postId = 'fb-post';
    const pfbidMatch = parsed.pathname.match(/pfbid([a-zA-Z0-9]+)/);
    const numericPostMatch = parsed.pathname.match(/\/posts\/([0-9a-zA-Z_]+)/);
    const reelMatch = parsed.pathname.match(/\/reel\/([0-9a-zA-Z_]+)/);
    const storyMatch = parsed.searchParams.get('story_fbid');
    const photoMatch = parsed.searchParams.get('fbid');

    if (pfbidMatch) {
      postId = `pfbid${pfbidMatch[1]}`;
    } else if (numericPostMatch) {
      postId = numericPostMatch[1];
    } else if (reelMatch) {
      postId = reelMatch[1];
    } else if (storyMatch) {
      postId = storyMatch;
    } else if (photoMatch) {
      postId = photoMatch;
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments.length === 0) {
        throw new Error(
          'Facebook link must point to a specific post, photo, or reel rather than the Facebook homepage.'
        );
      }
      postId = segments[segments.length - 1];
    }

    const embedUrl = `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(
      trimmed
    )}&show_text=true&width=500`;

    return {
      isValid: true,
      platform: 'facebook',
      postId,
      originalUrl: trimmed,
      embedUrl,
      embedHtml: `<iframe src="${embedUrl}" width="100%" height="450" style="border:none;overflow:hidden" scrolling="no" frameborder="0" allowfullscreen="true"></iframe>`,
      suggestedTitle: 'JIECEP PUP-MC Facebook Update',
      suggestedCategory: 'General Highlight',
      previewThumbnail: undefined,
    };
  }

  throw new Error('Only Facebook (facebook.com / fb.watch) and Instagram (instagram.com) post URLs are supported.');
}

export async function fetchPublicFeatures(): Promise<FeatureItem[]> {
  const cached = getCachedData<FeatureItem[]>('features');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('featured_posts')
        .select(
          'id, title, content, image_url, category, link, original_url, platform, post_id, embed_html, display_title, caption, display_order, status, created_at'
        )
        .eq('status', 'published')
        .order('display_order', { ascending: true });

      if (!error && data) {
        const mapped = data.map(mapFeatureFromDb);
        setCachedData('features', mapped);
        return mapped;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch features:', e);
    }
  }

  return [];
}

export async function fetchAdminFeatures(): Promise<FeatureItem[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('featured_posts')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map(mapFeatureFromDb);
}

export async function createFeaturedPost(data: Partial<FeatureItem>): Promise<FeatureItem> {
  const sb = requireSupabase();
  const current = getStoredUser();

  const rawUrl = data.originalUrl || data.link || '';
  const parsed = await parseSocialMediaUrl(rawUrl);

  const id = data.id || `feat-${Date.now()}`;
  const dbPayload = {
    id,
    title: data.displayTitle?.trim() || data.title?.trim() || parsed.suggestedTitle || 'Featured Social Post',
    content: data.caption?.trim() || data.content?.trim() || '',
    image_url: assertSafeOptionalUrl(data.imageUrl, 'Cover Image URL', true) || null,
    category: data.category || parsed.suggestedCategory || 'General Highlight',
    link: parsed.originalUrl,
    original_url: parsed.originalUrl,
    platform: parsed.platform,
    post_id: parsed.postId || data.postId || null,
    embed_html: parsed.embedHtml || data.embedHtml || null,
    display_title: data.displayTitle?.trim() || data.title?.trim() || parsed.suggestedTitle,
    caption: data.caption?.trim() || data.content?.trim() || '',
    display_order: data.displayOrder ?? 0,
    status: data.status || 'published',
    author_name: current?.name || 'Officer',
    author_email: current?.email || 'pupmbjiecep@gmail.com',
  };

  const { data: inserted, error } = await sb
    .from('featured_posts')
    .insert(dbPayload)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('create', 'features', dbPayload.title);
  return mapFeatureFromDb(inserted);
}

export async function updateFeaturedPost(
  id: string,
  data: Partial<FeatureItem>
): Promise<FeatureItem> {
  const sb = requireSupabase();
  const dbPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.originalUrl) {
    const parsed = await parseSocialMediaUrl(data.originalUrl);
    dbPayload.original_url = parsed.originalUrl;
    dbPayload.link = parsed.originalUrl;
    dbPayload.platform = parsed.platform;
    dbPayload.post_id = parsed.postId || null;
    dbPayload.embed_html = parsed.embedHtml || null;
  }

  if (data.title !== undefined) dbPayload.title = data.title;
  if (data.content !== undefined) dbPayload.content = data.content;
  if (data.imageUrl !== undefined) {
    dbPayload.image_url = assertSafeOptionalUrl(data.imageUrl, 'Cover Image URL', true) || null;
  }
  if (data.category !== undefined) dbPayload.category = data.category;
  if (data.displayTitle !== undefined) dbPayload.display_title = data.displayTitle;
  if (data.caption !== undefined) dbPayload.caption = data.caption;
  if (data.displayOrder !== undefined) dbPayload.display_order = data.displayOrder;
  if (data.status !== undefined) dbPayload.status = data.status;

  const { data: updated, error } = await sb
    .from('featured_posts')
    .update(dbPayload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'features', data.displayTitle || data.title || updated.title || id);
  return mapFeatureFromDb(updated);
}

export async function reorderFeaturedPosts(orderedIds: string[]): Promise<FeatureItem[]> {
  const sb = requireSupabase();
  const now = new Date().toISOString();
  const results = await Promise.all(
    orderedIds.map((id, index) =>
      sb
        .from('featured_posts')
        .update({ display_order: index + 1, updated_at: now })
        .eq('id', id)
    )
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);

  invalidatePublicCache();
  await logActivity('update', 'features', 'Reordered featured social posts');
  return fetchAdminFeatures();
}

export async function toggleFeaturedPostStatus(
  id: string,
  status: 'draft' | 'published'
): Promise<FeatureItem> {
  const updated = await updateFeaturedPost(id, { status });
  await logActivity(status === 'published' ? 'publish' : 'unpublish', 'features', updated.title);
  return updated;
}

export async function deleteFeaturedPost(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('featured_posts').delete().eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('delete', 'features', id);
}

function mapFeatureFromDb(r: any): FeatureItem {
  return {
    id: r.id,
    title: r.title,
    content: r.content,
    imageUrl: r.image_url,
    category: r.category,
    link: r.link,
    originalUrl: r.original_url,
    platform: r.platform,
    postId: r.post_id,
    embedHtml: r.embed_html,
    displayTitle: r.display_title,
    caption: r.caption,
    displayOrder: r.display_order,
    status: r.status,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// =============================================================================
// 3. E-LIBRARY GOOGLE DRIVE INTEGRATION (Metadata in Supabase, Files on Drive)
// =============================================================================

export async function fetchPublicLibraryFolders(): Promise<LibraryFolder[]> {
  const cached = getCachedData<LibraryFolder[]>('library_folders');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('library_folders')
        .select(
          'id, drive_folder_id, original_url, display_name, description, subject_code, subject_name, year_level, semester, display_order, status, files, last_synced_at, author_name, created_at'
        )
        .eq('status', 'published')
        .order('display_order', { ascending: true });

      if (!error && data) {
        const mapped = data.map(mapFolderFromDb);
        setCachedData('library_folders', mapped);
        return mapped;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch library folders:', e);
    }
  }

  return [];
}

export async function fetchAdminLibraryFolders(): Promise<LibraryFolder[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('library_folders')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map(mapFolderFromDb);
}

export async function validateDriveFolder(url: string) {
  return validateAndFetchDriveFolder(url);
}

export interface RegisterLibraryFolderInput {
  originalUrl?: string;
  folderUrl?: string;
  subjectCode?: string;
  subjectName?: string;
  yearLevel?: LibraryFolder['yearLevel'];
  semester?: LibraryFolder['semester'];
  displayName?: string;
  description?: string;
  displayOrder?: number;
  status?: 'draft' | 'published';
  files?: LibraryFolder['files'];
}

/**
 * Registers a new Google Drive folder in Supabase E-Library.
 * Accepts `originalUrl` (canonical) or `folderUrl` and validates Folder ID before persisting.
 */
export async function registerLibraryFolder(
  data: RegisterLibraryFolderInput
): Promise<LibraryFolder> {
  const sb = requireSupabase();
  const current = getStoredUser();

  const rawUrl = (data.originalUrl || data.folderUrl || '').trim();
  const folderId = extractDriveFolderId(rawUrl);
  if (!rawUrl || !folderId) {
    throw new Error(
      'Invalid Google Drive folder URL or ID. Expected format: https://drive.google.com/drive/folders/FOLDER_ID'
    );
  }

  let folderFiles = data.files || [];
  let resolvedName = data.displayName?.trim();
  let resolvedDesc = data.description?.trim();

  if (folderFiles.length === 0) {
    const driveRes = await validateAndFetchDriveFolder(rawUrl);
    if (!driveRes.isValid) {
      throw new Error(driveRes.error || 'Could not access the Google Drive folder.');
    }
    folderFiles = driveRes.files;
    if (!resolvedName && driveRes.name) resolvedName = driveRes.name;
    if (!resolvedDesc && driveRes.description) resolvedDesc = driveRes.description;
  }

  const subjectCode = (data.subjectCode || 'ECE 101').trim().toUpperCase();
  const subjectName = (data.subjectName || 'Engineering Course').trim();

  const id = `folder-${Date.now()}`;
  const dbPayload = {
    id,
    drive_folder_id: folderId,
    original_url: rawUrl,
    display_name: resolvedName || `${subjectCode} Course Materials`,
    description: resolvedDesc || 'Educational resources hosted on Google Drive',
    subject_code: subjectCode,
    subject_name: subjectName,
    year_level: data.yearLevel || 'first',
    semester: data.semester || 'first',
    display_order: data.displayOrder ?? 0,
    status: data.status || 'published',
    files: folderFiles,
    last_synced_at: new Date().toISOString(),
    author_name: current?.name || 'Officer',
    author_email: current?.email || 'pupmbjiecep@gmail.com',
  };

  const { data: inserted, error } = await sb
    .from('library_folders')
    .insert(dbPayload)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('create', 'library', `${subjectCode}: ${dbPayload.display_name}`);
  return mapFolderFromDb(inserted);
}

export async function updateLibraryFolder(
  id: string,
  data: Partial<LibraryFolder>
): Promise<LibraryFolder> {
  const sb = requireSupabase();
  const dbPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.originalUrl !== undefined) {
    const folderId = extractDriveFolderId(data.originalUrl);
    if (!folderId) {
      throw new Error('Invalid Google Drive folder URL or ID.');
    }
    dbPayload.original_url = data.originalUrl.trim();
    dbPayload.drive_folder_id = folderId;
  }
  if (data.displayName !== undefined) dbPayload.display_name = data.displayName;
  if (data.description !== undefined) dbPayload.description = data.description;
  if (data.subjectCode !== undefined) dbPayload.subject_code = data.subjectCode;
  if (data.subjectName !== undefined) dbPayload.subject_name = data.subjectName;
  if (data.yearLevel !== undefined) dbPayload.year_level = data.yearLevel;
  if (data.semester !== undefined) dbPayload.semester = data.semester;
  if (data.displayOrder !== undefined) dbPayload.display_order = data.displayOrder;
  if (data.status !== undefined) dbPayload.status = data.status;
  if (data.files !== undefined) dbPayload.files = data.files;
  if (data.lastSyncedAt !== undefined) dbPayload.last_synced_at = data.lastSyncedAt;

  const { data: updated, error } = await sb
    .from('library_folders')
    .update(dbPayload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'library', data.displayName || data.subjectCode || updated.display_name || id);
  return mapFolderFromDb(updated);
}

export async function syncLibraryFolder(id: string): Promise<LibraryFolder> {
  const sb = requireSupabase();

  const { data: folder, error: fetchErr } = await sb
    .from('library_folders')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchErr || !folder) throw new Error('Folder record not found in Supabase.');

  const driveRes = await validateAndFetchDriveFolder(
    folder.drive_folder_id || folder.original_url
  );
  if (!driveRes.isValid) {
    throw new Error(driveRes.error || 'Failed to synchronize files from Google Drive.');
  }

  const now = new Date().toISOString();
  const { data: updated, error: updateErr } = await sb
    .from('library_folders')
    .update({
      files: driveRes.files,
      last_synced_at: now,
      updated_at: now,
    })
    .eq('id', id)
    .select()
    .single();

  if (updateErr) throw new Error(updateErr.message);

  invalidatePublicCache();
  await logActivity('sync', 'library', folder.subject_code || folder.display_name);
  return mapFolderFromDb(updated);
}

export async function toggleLibraryFolderStatus(
  id: string,
  status: 'draft' | 'published'
): Promise<LibraryFolder> {
  const updated = await updateLibraryFolder(id, { status });
  await logActivity(status === 'published' ? 'publish' : 'unpublish', 'library', updated.displayName);
  return updated;
}

export async function deleteLibraryFolder(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('library_folders').delete().eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('delete', 'library', `${id} (Drive files untouched)`);
}

function mapFolderFromDb(r: any): LibraryFolder {
  return {
    id: r.id,
    driveFolderId: r.drive_folder_id,
    originalUrl: r.original_url,
    displayName: r.display_name,
    description: r.description,
    subjectCode: r.subject_code,
    subjectName: r.subject_name,
    yearLevel: r.year_level,
    semester: r.semester,
    displayOrder: r.display_order,
    status: r.status,
    lastSyncedAt: r.last_synced_at,
    files: r.files || [],
    author: {
      name: r.author_name || 'Officer',
      email: r.author_email || 'pupmbjiecep@gmail.com',
    },
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// =============================================================================
// 4. TRANSPARENCY REPORTS CMS
// =============================================================================

export async function fetchPublicTransparency(): Promise<TransparencyReportItem[]> {
  const cached = getCachedData<TransparencyReportItem[]>('transparency');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('transparency_records')
        .select(
          'id, type, title, period, date, summary, amount, signatories, pdf_size, pdf_url, highlights, display_order, status, created_at'
        )
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const mapped = data.map(mapTransparencyFromDb);
        setCachedData('transparency', mapped);
        return mapped;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch transparency reports:', e);
    }
  }

  return [];
}

export async function fetchAdminTransparency(): Promise<TransparencyReportItem[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('transparency_records')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []).map(mapTransparencyFromDb);
}

export async function createTransparencyReport(
  data: Partial<TransparencyReportItem>
): Promise<TransparencyReportItem> {
  const sb = requireSupabase();
  const id = data.id || `rep-${Date.now()}`;

  const dbPayload = {
    id,
    type: data.type || 'accomplishment',
    title: data.title,
    period: data.period,
    date: data.date,
    summary: data.summary,
    amount: data.amount || null,
    signatories: data.signatories || [],
    pdf_size: data.pdfSize || null,
    pdf_url: assertSafeOptionalUrl(data.pdfUrl, 'Document URL', true) || null,
    highlights: data.highlights || [],
    status: data.status || 'published',
  };

  const { data: inserted, error } = await sb
    .from('transparency_records')
    .insert(dbPayload)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('create', 'transparency', data.title || id);
  return mapTransparencyFromDb(inserted);
}

export async function updateTransparencyReport(
  id: string,
  data: Partial<TransparencyReportItem>
): Promise<TransparencyReportItem> {
  const sb = requireSupabase();
  const dbPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.type !== undefined) dbPayload.type = data.type;
  if (data.title !== undefined) dbPayload.title = data.title;
  if (data.period !== undefined) dbPayload.period = data.period;
  if (data.date !== undefined) dbPayload.date = data.date;
  if (data.summary !== undefined) dbPayload.summary = data.summary;
  if (data.amount !== undefined) dbPayload.amount = data.amount;
  if (data.signatories !== undefined) dbPayload.signatories = data.signatories;
  if (data.pdfSize !== undefined) dbPayload.pdf_size = data.pdfSize;
  if (data.pdfUrl !== undefined) {
    dbPayload.pdf_url = assertSafeOptionalUrl(data.pdfUrl, 'Document URL', true) || null;
  }
  if (data.highlights !== undefined) dbPayload.highlights = data.highlights;
  if (data.status !== undefined) dbPayload.status = data.status;

  const { data: updated, error } = await sb
    .from('transparency_records')
    .update(dbPayload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'transparency', data.title || updated.title || id);
  return mapTransparencyFromDb(updated);
}

export async function toggleTransparencyStatus(
  id: string,
  status: 'draft' | 'published'
): Promise<TransparencyReportItem> {
  return updateTransparencyReport(id, { status });
}

export async function deleteTransparencyReport(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('transparency_records').delete().eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('delete', 'transparency', id);
}

function mapTransparencyFromDb(r: any): TransparencyReportItem {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    period: r.period,
    date: r.date,
    summary: r.summary,
    amount: r.amount,
    signatories: r.signatories || [],
    pdfSize: r.pdf_size,
    pdfUrl: r.pdf_url,
    highlights: r.highlights || [],
    status: r.status,
    displayOrder: r.display_order,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// =============================================================================
// 5. ECE-SHARE INVENTORY, BORROW/RETURN LEDGER & DUTY OFFICER CMS
// =============================================================================

function formatEceShareSchemaError(err: { code?: string; message?: string }): string {
  const msg = err?.message || 'Database error';
  if (
    err?.code === '42703' ||
    err?.code === '42P01' ||
    msg.includes('available_quantity') ||
    msg.includes('eceshare_loans')
  ) {
    return 'ECE-Share Loans migration not applied yet. Please run supabase/migrations/20261225_eceshare_loans_and_stock.sql in your Supabase SQL Editor.';
  }
  return msg;
}

function resolveEceShareStatus(
  status: ItemStatus | undefined,
  availableQuantity: number,
  totalQuantity: number
): { status: ItemStatus; availableQuantity: number; quantity: number } {
  const safeTotal = Math.max(1, Math.floor(totalQuantity || 1));
  const clampedAvail = Math.max(0, Math.min(safeTotal, Math.floor(availableQuantity)));

  if (status === 'maintenance') {
    return { status: 'maintenance', availableQuantity: clampedAvail, quantity: safeTotal };
  }
  return {
    status: clampedAvail > 0 ? 'available' : 'borrowed',
    availableQuantity: clampedAvail,
    quantity: safeTotal,
  };
}

export async function fetchPublicEceShareItems(): Promise<EceShareItem[]> {
  const cached = getCachedData<EceShareItem[]>('eceshare_items');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('eceshare_items')
        .select(
          'id, name, code, category, status, description, quantity, available_quantity, specs, location, image_url, display_order, created_at'
        )
        .order('display_order', { ascending: true });

      if (!error && data) {
        const mapped = data.map(mapEceShareFromDb);
        setCachedData('eceshare_items', mapped);
        return mapped;
      }

      // Graceful fallback if `available_quantity` column migration has not been run yet
      if (error && (error.code === '42703' || error.message.includes('available_quantity'))) {
        const { data: legacyData, error: legacyErr } = await supabase
          .from('eceshare_items')
          .select(
            'id, name, code, category, status, description, quantity, specs, location, image_url, display_order, created_at'
          )
          .order('display_order', { ascending: true });

        if (!legacyErr && legacyData) {
          const mapped = legacyData.map(mapEceShareFromDb);
          setCachedData('eceshare_items', mapped);
          return mapped;
        }
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch inventory:', e);
    }
  }

  return [];
}

export async function fetchAdminEceShareItems(): Promise<EceShareItem[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('eceshare_items')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map(mapEceShareFromDb);
}

export async function createEceShareItem(data: Partial<EceShareItem>): Promise<EceShareItem> {
  const sb = requireSupabase();
  const id = data.id || `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const totalQty = Math.max(1, Number(data.quantity) || 1);
  const initialAvail =
    data.availableQuantity !== undefined
      ? Number(data.availableQuantity)
      : data.status === 'borrowed' || data.status === 'maintenance'
      ? 0
      : totalQty;

  const resolved = resolveEceShareStatus(data.status, initialAvail, totalQty);

  const dbPayload: Record<string, unknown> = {
    id,
    name: data.name?.trim(),
    code: data.code?.trim().toUpperCase(),
    category: data.category || 'Development Boards',
    status: resolved.status,
    description: data.description?.trim() || null,
    quantity: resolved.quantity,
    available_quantity: resolved.availableQuantity,
    specs: data.specs || [],
    location: data.location?.trim() || null,
    image_url: assertSafeOptionalUrl(data.imageUrl, 'Item Image URL', true) || null,
  };

  let { data: inserted, error } = await sb
    .from('eceshare_items')
    .insert(dbPayload)
    .select()
    .single();

  // Fallback for pre-migration schemas without `available_quantity`
  if (error && (error.code === '42703' || error.message.includes('available_quantity'))) {
    delete dbPayload.available_quantity;
    const retry = await sb.from('eceshare_items').insert(dbPayload).select().single();
    inserted = retry.data;
    error = retry.error;
  }

  if (error) throw new Error(formatEceShareSchemaError(error));
  invalidatePublicCache();
  await logActivity('create', 'ece-share', data.name || id);
  return mapEceShareFromDb(inserted);
}

export async function updateEceShareItem(
  id: string,
  data: Partial<EceShareItem>
): Promise<EceShareItem> {
  const sb = requireSupabase();
  const dbPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.name !== undefined) dbPayload.name = data.name.trim();
  if (data.code !== undefined) dbPayload.code = data.code.trim().toUpperCase();
  if (data.category !== undefined) dbPayload.category = data.category;
  if (data.description !== undefined) dbPayload.description = data.description.trim() || null;
  if (data.specs !== undefined) dbPayload.specs = data.specs;
  if (data.location !== undefined) dbPayload.location = data.location.trim() || null;
  if (data.imageUrl !== undefined) {
    dbPayload.image_url = assertSafeOptionalUrl(data.imageUrl, 'Item Image URL', true) || null;
  }

  if (data.quantity !== undefined || data.availableQuantity !== undefined || data.status !== undefined) {
    const { data: existing } = await sb
      .from('eceshare_items')
      .select('quantity, available_quantity, status')
      .eq('id', id)
      .maybeSingle();

    const nextTotal = Math.max(1, Number(data.quantity ?? existing?.quantity ?? 1));
    const currentAvail =
      typeof existing?.available_quantity === 'number'
        ? existing.available_quantity
        : existing?.status === 'available'
        ? existing?.quantity ?? 1
        : 0;

    let nextAvail =
      data.availableQuantity !== undefined ? Number(data.availableQuantity) : currentAvail;

    if (data.status === 'borrowed' && data.availableQuantity === undefined) {
      nextAvail = 0;
    } else if (data.status === 'available' && data.availableQuantity === undefined && nextAvail <= 0) {
      nextAvail = nextTotal;
    }

    const resolved = resolveEceShareStatus(
      data.status ?? (existing?.status as ItemStatus | undefined),
      nextAvail,
      nextTotal
    );

    dbPayload.quantity = resolved.quantity;
    dbPayload.available_quantity = resolved.availableQuantity;
    dbPayload.status = resolved.status;
  }

  let { data: updated, error } = await sb
    .from('eceshare_items')
    .update(dbPayload)
    .eq('id', id)
    .select()
    .single();

  if (error && (error.code === '42703' || error.message.includes('available_quantity'))) {
    delete dbPayload.available_quantity;
    const retry = await sb
      .from('eceshare_items')
      .update(dbPayload)
      .eq('id', id)
      .select()
      .single();
    updated = retry.data;
    error = retry.error;
  }

  if (error) throw new Error(formatEceShareSchemaError(error));
  invalidatePublicCache();
  await logActivity('update', 'ece-share', data.name || updated.name || id);
  return mapEceShareFromDb(updated);
}

export async function toggleEceShareItemStatus(
  id: string,
  status: ItemStatus
): Promise<EceShareItem> {
  return updateEceShareItem(id, { status });
}

export async function adjustEceShareStock(
  id: string,
  deltaAvailable: number
): Promise<EceShareItem> {
  const sb = requireSupabase();
  const { data: existing, error: fetchErr } = await sb
    .from('eceshare_items')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchErr || !existing) {
    throw new Error(fetchErr?.message || 'Equipment item not found.');
  }

  const totalQty = Math.max(1, Number(existing.quantity) || 1);
  const currentAvail =
    typeof existing.available_quantity === 'number'
      ? existing.available_quantity
      : existing.status === 'available'
      ? totalQty
      : 0;

  const nextAvail = Math.max(0, Math.min(totalQty, currentAvail + deltaAvailable));
  const nextStatus: ItemStatus =
    existing.status === 'maintenance'
      ? 'maintenance'
      : nextAvail > 0
      ? 'available'
      : 'borrowed';

  return updateEceShareItem(id, {
    quantity: totalQty,
    availableQuantity: nextAvail,
    status: nextStatus,
  });
}

export interface BulkImportSummary {
  created: number;
  updated: number;
  total: number;
}

export async function bulkImportEceShareItems(
  rows: Array<Partial<EceShareItem>>
): Promise<BulkImportSummary> {
  const sb = requireSupabase();
  if (!rows.length) {
    throw new Error('No valid equipment rows to import.');
  }

  // Fetch existing items so duplicate Asset Codes update cleanly instead of creating duplicates
  const { data: existingRows, error: fetchErr } = await sb
    .from('eceshare_items')
    .select('id, code, display_order');

  if (fetchErr) throw new Error(fetchErr.message);

  const codeToExisting = new Map<string, { id: string; display_order: number }>();
  let maxOrder = 0;
  for (const r of existingRows || []) {
    if (r.code) codeToExisting.set(String(r.code).trim().toUpperCase(), r);
    if (typeof r.display_order === 'number' && r.display_order > maxOrder) {
      maxOrder = r.display_order;
    }
  }

  let created = 0;
  let updated = 0;
  const now = new Date().toISOString();
  const upsertPayloads: Array<Record<string, unknown>> = [];
  const seenCodes = new Set<string>();

  rows.forEach((row, index) => {
    const name = row.name?.trim();
    const code = row.code?.trim().toUpperCase();
    if (!name || !code) return;
    if (seenCodes.has(code)) return;
    seenCodes.add(code);

    const existing = codeToExisting.get(code);
    const totalQty = Math.max(1, Number(row.quantity) || 1);
    const availInput =
      row.availableQuantity !== undefined
        ? Number(row.availableQuantity)
        : row.status === 'borrowed' || row.status === 'maintenance'
        ? 0
        : totalQty;
    const resolved = resolveEceShareStatus(row.status, availInput, totalQty);

    if (existing) {
      updated += 1;
    } else {
      created += 1;
    }

    upsertPayloads.push({
      id: existing?.id || `item-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 5)}`,
      name,
      code,
      category: row.category?.trim() || 'Development Boards',
      status: resolved.status,
      description: row.description?.trim() || null,
      quantity: resolved.quantity,
      available_quantity: resolved.availableQuantity,
      specs: row.specs || [],
      location: row.location?.trim() || null,
      image_url: assertSafeOptionalUrl(row.imageUrl, 'Item Image URL', true) || null,
      display_order: existing?.display_order ?? maxOrder + index + 1,
      updated_at: now,
    });
  });

  if (upsertPayloads.length === 0) {
    throw new Error('No valid equipment rows with both Name and Asset Code were found.');
  }

  let { error } = await sb.from('eceshare_items').upsert(upsertPayloads, { onConflict: 'id' });

  if (error && (error.code === '42703' || error.message.includes('available_quantity'))) {
    const legacyPayloads = upsertPayloads.map(({ available_quantity: _omit, ...rest }) => rest);
    const retry = await sb.from('eceshare_items').upsert(legacyPayloads, { onConflict: 'id' });
    error = retry.error;
  }

  if (error) throw new Error(formatEceShareSchemaError(error));

  invalidatePublicCache();
  await logActivity(
    'create',
    'ece-share',
    `Bulk import: ${created} added, ${updated} updated`
  );

  return { created, updated, total: created + updated };
}

export async function deleteEceShareItem(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('eceshare_items').delete().eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('delete', 'ece-share', id);
}

// -----------------------------------------------------------------------------
// ECE-SHARE BORROW & RETURN LEDGER (Auto-updates item availability)
// -----------------------------------------------------------------------------

export async function fetchAdminEceShareLoans(): Promise<{
  loans: EceShareLoan[];
  tableMissing: boolean;
}> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('eceshare_loans')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    if (error.code === '42P01' || error.message.includes('eceshare_loans')) {
      return { loans: [], tableMissing: true };
    }
    throw new Error(formatEceShareSchemaError(error));
  }

  return { loans: (data || []).map(mapLoanFromDb), tableMissing: false };
}

export interface SubmitBorrowRequestInput {
  itemId: string;
  itemName: string;
  itemCode: string;
  borrowerName: string;
  studentNumber: string;
  borrowerEmail?: string;
  quantity: number;
  purpose?: string;
  expectedReturnDate?: string;
}

/**
 * Public-safe student borrow request submission (inserts status='pending').
 * Availability changes only when an officer approves & releases the unit.
 */
export async function submitEceShareBorrowRequest(
  input: SubmitBorrowRequestInput
): Promise<void> {
  const sb = requireSupabase();

  const borrowerName = input.borrowerName.trim();
  const studentNumber = input.studentNumber.trim();
  const quantity = Math.max(1, Math.floor(Number(input.quantity) || 1));

  if (borrowerName.length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (studentNumber.length < 4) {
    throw new Error('Please enter a valid PUP Student Number.');
  }

  const id = `loan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const { error } = await sb.from('eceshare_loans').insert({
    id,
    item_id: input.itemId,
    item_name: input.itemName,
    item_code: input.itemCode,
    borrower_name: borrowerName,
    student_number: studentNumber,
    borrower_email: input.borrowerEmail?.trim() || null,
    quantity,
    purpose: input.purpose?.trim() || null,
    expected_return_date: input.expectedReturnDate?.trim() || null,
    status: 'pending',
  });

  if (error) throw new Error(formatEceShareSchemaError(error));
}

/**
 * Officer approves a pending borrow request & releases the apparatus.
 * Automatically decrements `available_quantity` and updates public availability status.
 */
export async function approveEceShareLoan(loanId: string): Promise<void> {
  const sb = requireSupabase();
  const current = getStoredUser();

  const { data: loan, error: loanErr } = await sb
    .from('eceshare_loans')
    .select('*')
    .eq('id', loanId)
    .single();

  if (loanErr || !loan) throw new Error(loanErr?.message || 'Borrow request not found.');
  if (loan.status !== 'pending') {
    throw new Error(`This request is already marked as "${loan.status}".`);
  }

  const { data: item, error: itemErr } = await sb
    .from('eceshare_items')
    .select('*')
    .eq('id', loan.item_id)
    .single();

  if (itemErr || !item) throw new Error('Linked apparatus item no longer exists in inventory.');
  if (item.status === 'maintenance') {
    throw new Error(`"${item.name}" is currently under maintenance and cannot be released.`);
  }

  const totalQty = Math.max(1, Number(item.quantity) || 1);
  const currentAvail =
    typeof item.available_quantity === 'number'
      ? item.available_quantity
      : item.status === 'available'
      ? totalQty
      : 0;

  if (currentAvail < loan.quantity) {
    throw new Error(
      `Only ${currentAvail} unit(s) of "${item.name}" are currently available, but ${loan.quantity} were requested.`
    );
  }

  const nextAvail = Math.max(0, currentAvail - loan.quantity);
  const nextStatus: ItemStatus = nextAvail > 0 ? 'available' : 'borrowed';
  const now = new Date().toISOString();

  const { error: stockErr } = await sb
    .from('eceshare_items')
    .update({
      available_quantity: nextAvail,
      status: nextStatus,
      updated_at: now,
    })
    .eq('id', item.id);

  if (stockErr) throw new Error(formatEceShareSchemaError(stockErr));

  const { error: updateLoanErr } = await sb
    .from('eceshare_loans')
    .update({
      status: 'borrowed',
      approved_by: current?.name || current?.email || 'Officer',
      borrowed_at: now,
      updated_at: now,
    })
    .eq('id', loanId);

  if (updateLoanErr) throw new Error(formatEceShareSchemaError(updateLoanErr));

  invalidatePublicCache();
  await logActivity(
    'update',
    'ece-share',
    `Released ${loan.quantity}x ${item.code} to ${loan.borrower_name} (${nextAvail}/${totalQty} left)`
  );
}

/**
 * Officer logs an immediate walk-in borrow directly from the Admin Desk.
 * Automatically decrements `available_quantity` and updates public availability status.
 */
export async function createDirectEceShareLoan(
  input: SubmitBorrowRequestInput & { notes?: string }
): Promise<void> {
  const sb = requireSupabase();
  const current = getStoredUser();

  const borrowerName = input.borrowerName.trim();
  const studentNumber = input.studentNumber.trim();
  const qty = Math.max(1, Math.floor(Number(input.quantity) || 1));

  if (borrowerName.length < 2 || studentNumber.length < 4) {
    throw new Error('Borrower Name and PUP Student Number are required.');
  }

  const { data: item, error: itemErr } = await sb
    .from('eceshare_items')
    .select('*')
    .eq('id', input.itemId)
    .single();

  if (itemErr || !item) throw new Error('Selected apparatus item not found.');
  if (item.status === 'maintenance') {
    throw new Error(`"${item.name}" is under maintenance and cannot be loaned.`);
  }

  const totalQty = Math.max(1, Number(item.quantity) || 1);
  const currentAvail =
    typeof item.available_quantity === 'number'
      ? item.available_quantity
      : item.status === 'available'
      ? totalQty
      : 0;

  if (currentAvail < qty) {
    throw new Error(`Only ${currentAvail} unit(s) available for "${item.name}".`);
  }

  const nextAvail = Math.max(0, currentAvail - qty);
  const nextStatus: ItemStatus = nextAvail > 0 ? 'available' : 'borrowed';
  const now = new Date().toISOString();

  const { error: stockErr } = await sb
    .from('eceshare_items')
    .update({
      available_quantity: nextAvail,
      status: nextStatus,
      updated_at: now,
    })
    .eq('id', item.id);

  if (stockErr) throw new Error(formatEceShareSchemaError(stockErr));

  const id = `loan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const { error: insertErr } = await sb.from('eceshare_loans').insert({
    id,
    item_id: item.id,
    item_name: item.name,
    item_code: item.code,
    borrower_name: borrowerName,
    student_number: studentNumber,
    borrower_email: input.borrowerEmail?.trim() || null,
    quantity: qty,
    purpose: input.purpose?.trim() || 'Walk-in laboratory borrow',
    expected_return_date: input.expectedReturnDate?.trim() || null,
    status: 'borrowed',
    approved_by: current?.name || current?.email || 'Officer',
    borrowed_at: now,
    notes: input.notes?.trim() || null,
    updated_at: now,
  });

  if (insertErr) throw new Error(formatEceShareSchemaError(insertErr));

  invalidatePublicCache();
  await logActivity(
    'create',
    'ece-share',
    `Walk-in loan: ${qty}x ${item.code} to ${borrowerName} (${nextAvail}/${totalQty} left)`
  );
}

/**
 * Officer marks a borrowed apparatus as returned.
 * Automatically restores `available_quantity` and sets public status back to 'available'.
 */
export async function markEceShareLoanReturned(loanId: string, notes?: string): Promise<void> {
  const sb = requireSupabase();

  const { data: loan, error: loanErr } = await sb
    .from('eceshare_loans')
    .select('*')
    .eq('id', loanId)
    .single();

  if (loanErr || !loan) throw new Error(loanErr?.message || 'Loan record not found.');
  if (loan.status !== 'borrowed') {
    throw new Error(`Only active borrowed loans can be marked returned (current: "${loan.status}").`);
  }

  const { data: item } = await sb
    .from('eceshare_items')
    .select('*')
    .eq('id', loan.item_id)
    .maybeSingle();

  const now = new Date().toISOString();

  if (item) {
    const totalQty = Math.max(1, Number(item.quantity) || 1);
    const currentAvail =
      typeof item.available_quantity === 'number'
        ? item.available_quantity
        : item.status === 'available'
        ? totalQty
        : 0;

    const nextAvail = Math.min(totalQty, currentAvail + loan.quantity);
    const nextStatus: ItemStatus =
      item.status === 'maintenance'
        ? 'maintenance'
        : nextAvail > 0
        ? 'available'
        : 'borrowed';

    const { error: stockErr } = await sb
      .from('eceshare_items')
      .update({
        available_quantity: nextAvail,
        status: nextStatus,
        updated_at: now,
      })
      .eq('id', item.id);

    if (stockErr) throw new Error(formatEceShareSchemaError(stockErr));
  }

  const { error: updateLoanErr } = await sb
    .from('eceshare_loans')
    .update({
      status: 'returned',
      returned_at: now,
      notes: notes?.trim() || loan.notes || null,
      updated_at: now,
    })
    .eq('id', loanId);

  if (updateLoanErr) throw new Error(formatEceShareSchemaError(updateLoanErr));

  invalidatePublicCache();
  await logActivity(
    'update',
    'ece-share',
    `Returned ${loan.quantity}x ${loan.item_code} from ${loan.borrower_name}`
  );
}

/**
 * Officer declines a pending borrow request (does not modify inventory stock).
 */
export async function rejectEceShareLoan(loanId: string, notes?: string): Promise<void> {
  const sb = requireSupabase();
  const current = getStoredUser();

  const { error } = await sb
    .from('eceshare_loans')
    .update({
      status: 'rejected',
      approved_by: current?.name || current?.email || 'Officer',
      notes: notes?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', loanId);

  if (error) throw new Error(formatEceShareSchemaError(error));
  await logActivity('update', 'ece-share', `Declined borrow request ${loanId}`);
}

export async function deleteEceShareLoan(loanId: string): Promise<void> {
  const sb = requireSupabase();
  const { data: loan } = await sb
    .from('eceshare_loans')
    .select('status')
    .eq('id', loanId)
    .maybeSingle();

  if (loan?.status === 'borrowed') {
    throw new Error('Mark this active loan as Returned before deleting it so stock stays accurate.');
  }

  const { error } = await sb.from('eceshare_loans').delete().eq('id', loanId);
  if (error) throw new Error(formatEceShareSchemaError(error));
  await logActivity('delete', 'ece-share', `Removed loan record ${loanId}`);
}

export async function fetchDutyOfficer(): Promise<DutyOfficer> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('eceshare_duty_officers')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        return {
          id: data.id,
          name: data.name,
          role: data.role,
          yearLevel: data.year_level,
          dutyDate: data.duty_date,
          hours: data.hours,
          location: data.location,
          isActive: data.is_active,
        };
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch duty officer:', e);
    }
  }

  return CURRENT_DUTY_OFFICER;
}

export async function updateDutyOfficer(officer: DutyOfficer): Promise<DutyOfficer> {
  const sb = requireSupabase();
  const id = officer.id || 'duty-1';
  const dbPayload = {
    id,
    name: officer.name,
    role: officer.role,
    year_level: officer.yearLevel,
    duty_date: officer.dutyDate,
    hours: officer.hours,
    location: officer.location,
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await sb
    .from('eceshare_duty_officers')
    .upsert(dbPayload)
    .select()
    .single();

  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'ece-share', `Custodian: ${officer.name}`);
  return {
    id: data.id,
    name: data.name,
    role: data.role,
    yearLevel: data.year_level,
    dutyDate: data.duty_date,
    hours: data.hours,
    location: data.location,
    isActive: data.is_active,
  };
}

function mapEceShareFromDb(r: any): EceShareItem {
  const totalQty = typeof r.quantity === 'number' && r.quantity > 0 ? r.quantity : 1;
  const availableQuantity =
    typeof r.available_quantity === 'number'
      ? Math.max(0, Math.min(totalQty, r.available_quantity))
      : r.status === 'available'
      ? totalQty
      : 0;

  return {
    id: r.id,
    name: r.name,
    code: r.code,
    category: r.category,
    status: r.status,
    description: r.description,
    quantity: totalQty,
    availableQuantity,
    specs: r.specs || [],
    location: r.location,
    imageUrl: r.image_url,
    displayOrder: r.display_order,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function mapLoanFromDb(r: any): EceShareLoan {
  return {
    id: r.id,
    itemId: r.item_id,
    itemName: r.item_name,
    itemCode: r.item_code,
    borrowerName: r.borrower_name,
    studentNumber: r.student_number,
    borrowerEmail: r.borrower_email || undefined,
    quantity: Number(r.quantity) || 1,
    purpose: r.purpose || undefined,
    expectedReturnDate: r.expected_return_date || undefined,
    status: r.status,
    approvedBy: r.approved_by || undefined,
    borrowedAt: r.borrowed_at || undefined,
    returnedAt: r.returned_at || undefined,
    notes: r.notes || undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// =============================================================================
// 6. SAFE SPACE CHANNELS & VENTS CMS
// =============================================================================

export async function fetchSafeSpaceChannels(): Promise<SafeSpaceCategory[]> {
  const cached = getCachedData<SafeSpaceCategory[]>('safe_channels');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('safe_space_channels')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (!error && data && data.length > 0) {
        const mapped = data.map((d: any) => ({
          id: d.id,
          title: d.title,
          description: d.description,
          iconName: d.icon_name,
          actionText: d.action_text,
          type: d.type,
          linkUrl: d.link_url,
          isActive: d.is_active,
          displayOrder: d.display_order,
        }));
        setCachedData('safe_channels', mapped);
        return mapped;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch channels:', e);
    }
  }

  return SAFE_SPACE_CHANNELS;
}

export async function updateSafeSpaceChannel(
  id: string,
  updates: Partial<SafeSpaceCategory>
): Promise<void> {
  const sb = requireSupabase();
  const dbPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.title !== undefined) dbPayload.title = updates.title;
  if (updates.description !== undefined) dbPayload.description = updates.description;
  if (updates.actionText !== undefined) dbPayload.action_text = updates.actionText;
  if (updates.linkUrl !== undefined) {
    dbPayload.link_url = assertSafeOptionalUrl(updates.linkUrl, 'Channel Target URL') || null;
  }

  const { error } = await sb.from('safe_space_channels').update(dbPayload).eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'safe-space', `Channel: ${id}`);
}

export async function fetchSafeSpaceVents(): Promise<VentSubmission[]> {
  const cached = getCachedData<VentSubmission[]>('safe_vents');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('safe_space_vents')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(30);

      if (!error && data) {
        const mapped = data.map(mapVentFromDb);
        setCachedData('safe_vents', mapped);
        return mapped;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch vents:', e);
    }
  }

  return [];
}

export async function fetchAdminSafeSpaceVents(): Promise<VentSubmission[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('safe_space_vents')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);
  return (data || []).map(mapVentFromDb);
}

export async function moderateSafeSpaceVent(
  id: string,
  status: 'published' | 'rejected'
): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('safe_space_vents').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'safe-space', `Vent ${id} -> ${status}`);
}

export async function deleteSafeSpaceVent(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('safe_space_vents').delete().eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('delete', 'safe-space', `Vent ${id}`);
}

export async function createSafeSpaceVent(
  data: Partial<VentSubmission>,
  isAdminPost = false
): Promise<void> {
  const sb = requireSupabase();
  const id = `vent-${Date.now()}`;
  const dbPayload = {
    id,
    category: data.category || 'Peer Encouragement',
    message: data.message?.trim(),
    date:
      data.date ||
      new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    mood: data.mood || 'Encouraging',
    status: isAdminPost ? data.status || 'published' : 'pending',
  };

  const { error } = await sb.from('safe_space_vents').insert(dbPayload);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  if (isAdminPost) {
    await logActivity('create', 'safe-space', `Note: ${dbPayload.category}`);
  }
}

function mapVentFromDb(d: any): VentSubmission {
  return {
    id: d.id,
    category: d.category,
    message: d.message,
    date: d.date,
    mood: d.mood,
    status: d.status,
    createdAt: d.created_at,
  };
}

// =============================================================================
// 7. ABOUT US & OFFICERS DIRECTORY CMS
// =============================================================================

export async function fetchOrgInfo(): Promise<OrgInfoRecord> {
  const cached = getCachedData<OrgInfoRecord>('org_info');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('organization_info')
        .select('*')
        .eq('id', 'main')
        .maybeSingle();

      if (!error && data) {
        const info: OrgInfoRecord = {
          id: data.id,
          orgNameLine1: data.org_name_line1,
          orgHighlight: data.org_highlight,
          orgChapter: data.org_chapter,
          motto: data.motto,
          mission: data.mission,
          vision: data.vision,
          officersTerm: data.officers_term,
          committeeTerm: data.committee_term,
        };
        setCachedData('org_info', info);
        return info;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch org info:', e);
    }
  }

  return {
    orgNameLine1: ABOUT_DATA.orgNameLine1,
    orgHighlight: ABOUT_DATA.orgHighlight,
    orgChapter: ABOUT_DATA.orgChapter,
    motto: ABOUT_DATA.motto,
    mission: ABOUT_DATA.mission,
    vision: ABOUT_DATA.vision,
    officersTerm: ABOUT_DATA.officersTerm,
    committeeTerm: ABOUT_DATA.committeeTerm,
  };
}

export async function updateOrgInfo(info: OrgInfoRecord): Promise<void> {
  const sb = requireSupabase();
  const dbPayload = {
    id: 'main',
    org_name_line1: info.orgNameLine1,
    org_highlight: info.orgHighlight,
    org_chapter: info.orgChapter,
    motto: info.motto,
    mission: info.mission,
    vision: info.vision,
    officers_term: info.officersTerm,
    committee_term: info.committeeTerm,
    updated_at: new Date().toISOString(),
  };

  const { error } = await sb.from('organization_info').upsert(dbPayload);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'about', 'Organization Profile');
}

export async function fetchOfficers(): Promise<OfficerRecord[]> {
  const cached = getCachedData<OfficerRecord[]>('officers');
  if (cached && cached.length > 0) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('officers')
        .select(
          'id, name, position, unit, committee_name, image_url, term, display_order, is_active'
        )
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (!error && data && data.length > 0) {
        const mapped = data.map((d: any) => ({
          id: d.id,
          name: d.name,
          position: d.position,
          unit: d.unit,
          committeeName: d.committee_name,
          imageUrl: d.image_url,
          term: d.term,
          displayOrder: d.display_order,
          isActive: d.is_active,
        }));
        setCachedData('officers', mapped);
        return mapped;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch officers:', e);
    }
  }

  const execs: OfficerRecord[] = ABOUT_DATA.officers.map((o) => ({
    id: o.id,
    name: o.name,
    position: o.position,
    unit: 'executive',
    imageUrl: o.imageUrl,
    term: ABOUT_DATA.officersTerm,
    isActive: true,
  }));
  const comms: OfficerRecord[] = ABOUT_DATA.committeeMembers.map((c) => ({
    id: c.id,
    name: c.name,
    position: 'Member',
    unit: 'committee',
    committeeName: c.committee,
    imageUrl: c.imageUrl,
    term: ABOUT_DATA.committeeTerm,
    isActive: true,
  }));
  return [...execs, ...comms];
}

export async function createOfficer(officer: Partial<OfficerRecord>): Promise<void> {
  const sb = requireSupabase();
  const id = officer.id || `off-${Date.now()}`;
  const dbPayload = {
    id,
    name: officer.name,
    position: officer.position,
    unit: officer.unit || 'executive',
    committee_name: officer.committeeName || null,
    image_url: assertSafeOptionalUrl(officer.imageUrl, 'Officer Portrait URL', true) || '/LogoJIECEP.png',
    term: officer.term || 'A.Y. 2026-2027',
    is_active: officer.isActive ?? true,
  };
  const { error } = await sb.from('officers').insert(dbPayload);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('create', 'about', `Officer: ${officer.name}`);
}

export async function updateOfficer(id: string, officer: Partial<OfficerRecord>): Promise<void> {
  const sb = requireSupabase();
  const dbPayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (officer.name !== undefined) dbPayload.name = officer.name;
  if (officer.position !== undefined) dbPayload.position = officer.position;
  if (officer.unit !== undefined) dbPayload.unit = officer.unit;
  if (officer.committeeName !== undefined) dbPayload.committee_name = officer.committeeName;
  if (officer.imageUrl !== undefined) {
    dbPayload.image_url =
      assertSafeOptionalUrl(officer.imageUrl, 'Officer Portrait URL', true) || '/LogoJIECEP.png';
  }
  if (officer.term !== undefined) dbPayload.term = officer.term;
  if (officer.isActive !== undefined) dbPayload.is_active = officer.isActive;

  const { error } = await sb.from('officers').update(dbPayload).eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'about', `Officer: ${officer.name || id}`);
}

export async function deleteOfficer(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('officers').delete().eq('id', id);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('delete', 'about', `Officer ${id}`);
}

export async function fetchContactInfo() {
  const cached = getCachedData<typeof ABOUT_DATA.contacts>('contacts');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from('site_settings')
        .select('email, facebook_name, facebook_url, instagram_name, instagram_url')
        .eq('id', 'global')
        .maybeSingle();
      if (data) {
        const res = {
          email: data.email || ABOUT_DATA.contacts.email,
          facebook: data.facebook_name || ABOUT_DATA.contacts.facebook,
          facebookUrl: data.facebook_url || ABOUT_DATA.contacts.facebookUrl,
          instagram: data.instagram_name || ABOUT_DATA.contacts.instagram,
          instagramUrl: data.instagram_url || ABOUT_DATA.contacts.instagramUrl,
        };
        setCachedData('contacts', res);
        return res;
      }
    } catch {
      // Fall back to static defaults on public read failure
    }
  }
  return ABOUT_DATA.contacts;
}

export async function updateContactInfo(contacts: {
  email: string;
  facebook: string;
  facebookUrl: string;
  instagram: string;
  instagramUrl: string;
}): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb
    .from('site_settings')
    .update({
      email: contacts.email,
      facebook_name: contacts.facebook,
      facebook_url: assertSafeOptionalUrl(contacts.facebookUrl, 'Facebook URL') || '',
      instagram_name: contacts.instagram,
      instagram_url: assertSafeOptionalUrl(contacts.instagramUrl, 'Instagram URL') || '',
      updated_at: new Date().toISOString(),
    })
    .eq('id', 'global');
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'about', 'Contact Information');
}

// =============================================================================
// 8. GLOBAL WEBSITE SETTINGS CMS
// =============================================================================

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const cached = getCachedData<SiteSettings>('site_settings');
  if (cached) return cached;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'global')
        .maybeSingle();

      if (!error && data) {
        const res: SiteSettings = {
          id: data.id,
          siteName: data.site_name,
          logoUrl: data.logo_url,
          faviconUrl: data.favicon_url,
          footerText: data.footer_text,
          announcementBanner: data.announcement_banner,
          isBannerActive: Boolean(data.is_banner_active),
          email: data.email,
          facebookName: data.facebook_name,
          facebookUrl: data.facebook_url,
          instagramName: data.instagram_name,
          instagramUrl: data.instagram_url,
          borrowFormUrl: data.borrow_form_url,
          returnFormUrl: data.return_form_url,
          safeSpaceFormUrl: data.safe_space_form_url,
          nglUrl: data.ngl_url,
          discordUrl: data.discord_url,
        };
        setCachedData('site_settings', res);
        return res;
      }
    } catch (e) {
      console.warn('[Supabase] Failed to fetch settings:', e);
    }
  }

  return {
    siteName: 'ECENTRAL',
    logoUrl: '/LogoJIECEP.png',
    footerText:
      'Junior Institute of Electronics Engineers of the Philippines - PUP Maragondon Campus',
    announcementBanner:
      'WELCOME TO ECENTRAL 2.0 • THE OFFICIAL ACADEMIC & RESOURCE HUB OF JIECEP PUP-MC',
    isBannerActive: true,
    email: 'pupmbjiecep@gmail.com',
    facebookName: 'Junior Institute of Electronics Engineers of the Philippines - PUP MC',
    facebookUrl: 'https://facebook.com',
    instagramName: 'JIECEP - PUPMC',
    instagramUrl: 'https://instagram.com',
    borrowFormUrl: '',
    returnFormUrl: '',
    safeSpaceFormUrl: '',
    nglUrl: '',
    discordUrl: '',
  };
}

export async function updateSiteSettings(settings: SiteSettings): Promise<void> {
  const sb = requireSupabase();
  const dbPayload = {
    id: 'global',
    site_name: settings.siteName,
    logo_url: assertSafeOptionalUrl(settings.logoUrl, 'Logo URL', true) || '/LogoJIECEP.png',
    favicon_url: assertSafeOptionalUrl(settings.faviconUrl, 'Favicon URL', true) || null,
    footer_text: settings.footerText,
    announcement_banner: settings.announcementBanner || null,
    is_banner_active: settings.isBannerActive,
    email: settings.email,
    facebook_name: settings.facebookName,
    facebook_url: assertSafeOptionalUrl(settings.facebookUrl, 'Facebook URL') || '',
    instagram_name: settings.instagramName,
    instagram_url: assertSafeOptionalUrl(settings.instagramUrl, 'Instagram URL') || '',
    borrow_form_url: assertSafeOptionalUrl(settings.borrowFormUrl, 'Borrow Form URL') || null,
    return_form_url: assertSafeOptionalUrl(settings.returnFormUrl, 'Return Form URL') || null,
    safe_space_form_url:
      assertSafeOptionalUrl(settings.safeSpaceFormUrl, 'Safe Space Form URL') || null,
    ngl_url: assertSafeOptionalUrl(settings.nglUrl, 'NGL URL') || null,
    discord_url: assertSafeOptionalUrl(settings.discordUrl, 'Discord URL') || null,
    updated_at: new Date().toISOString(),
  };

  const { error } = await sb.from('site_settings').upsert(dbPayload);
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'settings', 'Global Website Settings');
}

export async function updateDiscordLink(url: string): Promise<void> {
  const sb = requireSupabase();
  const safeUrl = assertSafeOptionalUrl(url, 'Discord Invite URL') || null;
  const { error } = await sb
    .from('site_settings')
    .update({ discord_url: safeUrl, updated_at: new Date().toISOString() })
    .eq('id', 'global');
  if (error) throw new Error(error.message);
  invalidatePublicCache();
  await logActivity('update', 'safe-space', 'Discord Invite URL');
}

// =============================================================================
// 9. ADMINISTRATOR MANAGEMENT (Super Admin Restricted via RLS)
// =============================================================================

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map((d: any) => ({
    id: d.id,
    email: d.email,
    name: d.name,
    avatarUrl: d.avatar_url,
    role: d.role as AdminRoleType,
    isActive: d.is_active,
    createdAt: d.created_at,
    updatedAt: d.updated_at,
  }));
}

export async function inviteAdminUser(
  email: string,
  name: string,
  role: AdminRoleType
): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('admin_users').insert({
    email: email.toLowerCase().trim(),
    name: name.trim(),
    role,
    is_active: true,
  });
  if (error) throw new Error(error.message);
  await logActivity('create', 'admins', `Officer authorized: ${email} (${role})`);
}

export async function updateAdminUserRole(id: string, role: AdminRoleType): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb
    .from('admin_users')
    .update({ role, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
  await logActivity('update', 'admins', `Admin ${id} -> ${role}`);
}

export async function toggleAdminUserActive(id: string, isActive: boolean): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb
    .from('admin_users')
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
  await logActivity('update', 'admins', `Admin ${id} active -> ${isActive}`);
}

export async function deleteAdminUser(id: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.from('admin_users').delete().eq('id', id);
  if (error) throw new Error(error.message);
  await logActivity('delete', 'admins', `Admin ${id}`);
}

// =============================================================================
// 10. ACTIVITY LOGGING & METRICS
// =============================================================================

export async function logActivity(
  action: AdminActivityLog['action'],
  module: AdminActivityLog['module'],
  targetTitle: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const current = getStoredUser();

  try {
    await supabase.from('activity_logs').insert({
      action,
      module,
      target_title: targetTitle,
      officer_name: current?.name || 'Officer',
      officer_email: current?.email || 'pupmbjiecep@gmail.com',
    });
  } catch {
    // Non-blocking audit log write
  }
}

export async function fetchActivityLogs(): Promise<AdminActivityLog[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw new Error(error.message);
  return (data || []).map((d: any) => ({
    id: d.id,
    action: d.action,
    module: d.module,
    targetTitle: d.target_title,
    officerName: d.officer_name,
    officerEmail: d.officer_email,
    timestamp: d.created_at,
  }));
}

export function computeAdminMetrics(params: {
  announcements: Announcement[];
  features: FeatureItem[];
  libraryFolders: LibraryFolder[];
  transparencyReports: TransparencyReportItem[];
  eceShareItems: EceShareItem[];
  activityLogs: AdminActivityLog[];
}): AdminMetrics {
  const { announcements, features, libraryFolders, transparencyReports, eceShareItems, activityLogs } =
    params;

  return {
    announcements: {
      total: announcements.length,
      published: announcements.filter((a) => a.status === 'published').length,
      drafts: announcements.filter((a) => a.status === 'draft').length,
    },
    features: {
      total: features.length,
      published: features.filter((f) => f.status === 'published').length,
      drafts: features.filter((f) => f.status === 'draft').length,
      facebook: features.filter((f) => f.platform === 'facebook').length,
      instagram: features.filter((f) => f.platform === 'instagram').length,
    },
    library: {
      totalFolders: libraryFolders.length,
      publishedFolders: libraryFolders.filter((f) => f.status === 'published').length,
      draftFolders: libraryFolders.filter((f) => f.status === 'draft').length,
      totalFiles: libraryFolders.reduce((acc, f) => acc + (f.files?.length || 0), 0),
    },
    transparency: {
      total: transparencyReports.length,
      accomplishments: transparencyReports.filter((t) => t.type === 'accomplishment').length,
      financial: transparencyReports.filter((t) => t.type === 'financial').length,
    },
    eceShare: {
      totalItems: eceShareItems.length,
      availableItems: eceShareItems.filter((s) => s.status === 'available').length,
      borrowedItems: eceShareItems.filter((s) => s.status === 'borrowed').length,
    },
    recentActivity: activityLogs,
  };
}

export async function fetchAdminMetrics(): Promise<AdminMetrics> {
  const sb = requireSupabase();
  const [annRes, featRes, folderRes, transRes, shareRes, logsRes] = await Promise.all([
    sb.from('announcements').select('status'),
    sb.from('featured_posts').select('status, platform'),
    sb.from('library_folders').select('status, files'),
    sb.from('transparency_records').select('type'),
    sb.from('eceshare_items').select('status'),
    fetchActivityLogs(),
  ]);

  const annData = annRes.data || [];
  const featData = featRes.data || [];
  const folderData = folderRes.data || [];
  const transData = transRes.data || [];
  const shareData = shareRes.data || [];

  return {
    announcements: {
      total: annData.length,
      published: annData.filter((a) => a.status === 'published').length,
      drafts: annData.filter((a) => a.status === 'draft').length,
    },
    features: {
      total: featData.length,
      published: featData.filter((f) => f.status === 'published').length,
      drafts: featData.filter((f) => f.status === 'draft').length,
      facebook: featData.filter((f) => f.platform === 'facebook').length,
      instagram: featData.filter((f) => f.platform === 'instagram').length,
    },
    library: {
      totalFolders: folderData.length,
      publishedFolders: folderData.filter((f) => f.status === 'published').length,
      draftFolders: folderData.filter((f) => f.status === 'draft').length,
      totalFiles: folderData.reduce((acc, f) => acc + (f.files?.length || 0), 0),
    },
    transparency: {
      total: transData.length,
      accomplishments: transData.filter((t) => t.type === 'accomplishment').length,
      financial: transData.filter((t) => t.type === 'financial').length,
    },
    eceShare: {
      totalItems: shareData.length,
      availableItems: shareData.filter((s) => s.status === 'available').length,
      borrowedItems: shareData.filter((s) => s.status === 'borrowed').length,
    },
    recentActivity: logsRes,
  };
}
