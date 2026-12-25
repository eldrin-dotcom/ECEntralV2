import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseKey &&
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('placeholder') &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseKey.includes('placeholder') &&
    !supabaseKey.includes('your-publishable-key') &&
    !supabaseKey.includes('your-anon-key') &&
    !supabaseKey.startsWith('sb_secret_')
);

function createSafeSupabaseClient() {
  if (!isSupabaseConfigured) return null;
  try {
    return createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.warn('[Supabase] Primary client init failed; retrying without persistent storage:', err);
    try {
      return createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      });
    } catch {
      return null;
    }
  }
}

export const supabase = createSafeSupabaseClient();

/**
 * Sign in an authorized officer using Supabase Email + Password authentication.
 * After sign-in, AdminPortal verifies the user against public.admin_users (is_active = true).
 */
export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<{ error: Error | null }> {
  if (!supabase) {
    return {
      error: new Error(
        'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env or Vercel project settings.'
      ),
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  return { error: error ? new Error(error.message) : null };
}

/**
 * Sign out current admin user from Supabase Auth.
 */
export async function signOutAdmin(): Promise<void> {
  if (supabase) {
    await supabase.auth.signOut();
  }
}

/**
 * Get current authenticated Supabase user.
 */
export async function getSupabaseUser() {
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/gif',
  'application/pdf',
]);

/**
 * Client-side Canvas Image Compression for Supabase Free Tier Optimization.
 * Resizes and compresses raster images to WebP before upload to stay well under the 1GB free quota.
 */
export async function compressImage(
  file: File,
  maxWidth = 1200,
  maxHeight = 1200,
  quality = 0.82
): Promise<File> {
  if (!file.type.startsWith('image/') || file.type.includes('svg') || file.type.includes('gif')) {
    return file;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) {
              resolve(file);
            } else {
              const compressedFile = new File(
                [blob],
                file.name.replace(/\.[^.]+$/, '.webp'),
                { type: 'image/webp', lastModified: Date.now() }
              );
              resolve(compressedFile);
            }
          },
          'image/webp',
          quality
        );
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
}

/**
 * Upload an image or PDF (<= 5MB) to Supabase Storage bucket 'ecentral-media'.
 * Never falls back to Base64 Data URLs in PostgreSQL to protect the 500MB free-tier DB quota.
 */
export async function uploadMedia(
  file: File,
  folder = 'uploads'
): Promise<{ url: string; error?: string }> {
  const MAX_SIZE_BYTES = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE_BYTES) {
    return {
      url: '',
      error: `File size exceeds 5MB (${(file.size / (1024 * 1024)).toFixed(
        1
      )}MB). To stay within Supabase free-tier limits, link large documents via Google Drive instead.`,
    };
  }

  if (file.type && !ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
    return {
      url: '',
      error: `Unsupported file type "${file.type}". Allowed formats: JPG, PNG, WebP, GIF, SVG, and PDF.`,
    };
  }

  if (!supabase) {
    return {
      url: '',
      error:
        'Supabase Storage is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to upload files.',
    };
  }

  let uploadableFile = file;
  if (file.type.startsWith('image/') && !file.type.includes('svg') && !file.type.includes('gif')) {
    const isAvatar = folder.includes('officers') || folder.includes('profile');
    uploadableFile = await compressImage(
      file,
      isAvatar ? 400 : 1200,
      isAvatar ? 400 : 1200,
      0.82
    );
  }

  try {
    const timestamp = Date.now();
    const cleanFileName = uploadableFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${folder}/${timestamp}_${cleanFileName}`;

    const { error: uploadError } = await supabase.storage
      .from('ecentral-media')
      .upload(filePath, uploadableFile, {
        cacheControl: '31536000',
        upsert: false,
      });

    if (uploadError) {
      return {
        url: '',
        error: `Storage upload failed: ${uploadError.message}`,
      };
    }

    const { data } = supabase.storage.from('ecentral-media').getPublicUrl(filePath);
    return { url: data.publicUrl };
  } catch (err: any) {
    return {
      url: '',
      error: err?.message || 'Unexpected error while uploading media to Supabase Storage.',
    };
  }
}
