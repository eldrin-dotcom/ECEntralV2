import type { DriveFileItem } from '../types';

export interface DriveValidationResult {
  isValid: boolean;
  folderId?: string;
  name?: string;
  suggestedName?: string;
  description?: string;
  filesCount: number;
  files: DriveFileItem[];
  isSimulated?: boolean;
  error?: string;
}

/**
 * Extracts Google Drive folder ID from diverse Google Drive URL patterns.
 * Supports:
 * - https://drive.google.com/drive/folders/FOLDER_ID
 * - https://drive.google.com/drive/u/0/folders/FOLDER_ID
 * - https://drive.google.com/open?id=FOLDER_ID
 * - Raw Folder ID string (e.g. 1A2b3c_XyZ...)
 */
export function extractDriveFolderId(inputUrlOrId: string): string | null {
  if (!inputUrlOrId) return null;
  const trimmed = inputUrlOrId.trim();

  // Pattern 1 & 2: https://drive.google.com/drive(/u/0)/folders/FOLDER_ID
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch && folderMatch[1]) {
    return folderMatch[1];
  }

  // Pattern 3: https://drive.google.com/open?id=FOLDER_ID
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    return idMatch[1];
  }

  // Pattern 4: Raw folder ID (typically 15-60 characters)
  if (/^[a-zA-Z0-9_-]{15,60}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Formats file byte sizes to readable units (KB, MB, GB).
 */
export function formatBytes(bytes?: number): string {
  if (!bytes || isNaN(bytes) || bytes <= 0) return 'Unknown Size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * Extracts a Google Drive file ID from common Google Drive / Docs / Slides / Sheets file URLs.
 */
export function extractDriveFileId(inputUrl?: string): string | null {
  if (!inputUrl) return null;
  const trimmed = inputUrl.trim();
  if (!trimmed || trimmed.includes('/folders/')) return null;

  // https://drive.google.com/file/d/FILE_ID/... or https://docs.google.com/.../d/FILE_ID/...
  const filePathMatch = trimmed.match(/\/(?:file|document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]{10,})/);
  if (filePathMatch && filePathMatch[1]) {
    return filePathMatch[1];
  }

  // https://drive.google.com/open?id=FILE_ID or https://drive.google.com/uc?export=...&id=FILE_ID
  if (/drive\.google\.com/i.test(trimmed)) {
    const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (idMatch && idMatch[1]) {
      return idMatch[1];
    }
  }

  return null;
}

/**
 * Permanent Google Drive thumbnail URL for public files (PDFs, Docs, Slides, Images, Videos).
 * Render with referrerPolicy="no-referrer" so Google CDN serves the thumbnail cleanly.
 */
export function getDriveThumbnailUrl(fileId: string, widthPx = 640): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${widthPx}`;
}

/**
 * Official Google Drive inline preview URL (lets students read/review files without downloading).
 */
export function getDrivePreviewUrl(fileId: string, isFolder = false): string {
  if (isFolder) {
    return `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(fileId)}#grid`;
  }
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}

/**
 * Direct Google Drive download URL for a file.
 */
export function getDriveDownloadUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
}

/**
 * Clean file extension parser.
 */
export function getExtension(fileName: string, mimeType?: string): string {
  if (mimeType === 'application/vnd.google-apps.folder') return 'folder';
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext && ext.length <= 5 && ext !== fileName.toLowerCase()) {
    return ext;
  }
  if (mimeType?.includes('pdf')) return 'pdf';
  if (mimeType?.includes('word') || mimeType?.includes('document')) return 'docx';
  if (mimeType?.includes('presentation') || mimeType?.includes('powerpoint')) return 'pptx';
  if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return 'xlsx';
  if (mimeType?.includes('image')) return 'png';
  if (mimeType?.includes('zip') || mimeType?.includes('compressed')) return 'zip';
  return 'file';
}

/**
 * Fetches live Google Drive folder metadata and file contents via Google Drive REST API v3.
 * Never fabricates mock files on failure — surfaces actionable permission or config errors.
 */
export async function validateAndFetchDriveFolder(
  urlOrId: string,
  apiKeyOverride?: string
): Promise<DriveValidationResult> {
  const folderId = extractDriveFolderId(urlOrId);

  if (!folderId) {
    return {
      isValid: false,
      filesCount: 0,
      files: [],
      error:
        'Invalid Google Drive link format. Expected: https://drive.google.com/drive/folders/FOLDER_ID',
    };
  }

  const effectiveApiKey = (
    apiKeyOverride ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_DRIVE_API_KEY) ||
    ''
  ).trim();

  if (!effectiveApiKey || effectiveApiKey.startsWith('your_') || effectiveApiKey.length <= 15) {
    return {
      isValid: false,
      folderId,
      filesCount: 0,
      files: [],
      error:
        'Google Drive API Key (VITE_GOOGLE_DRIVE_API_KEY) is not configured. Add a restricted Google Drive API v3 key to your .env or Vercel Environment Variables to verify and sync live folders.',
    };
  }

  try {
    // 1. Fetch Folder Metadata
    const metaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      folderId
    )}?fields=id,name,description,mimeType&supportsAllDrives=true&key=${encodeURIComponent(
      effectiveApiKey
    )}`;

    const metaRes = await fetch(metaUrl);
    if (!metaRes.ok) {
      if (metaRes.status === 404) {
        return {
          isValid: false,
          folderId,
          filesCount: 0,
          files: [],
          error:
            'Google Drive folder not found (404). Verify the folder URL, ensure it was not deleted, and confirm sharing is set to "Anyone with the link can view".',
        };
      }
      if (metaRes.status === 403) {
        return {
          isValid: false,
          folderId,
          filesCount: 0,
          files: [],
          error:
            'Google Drive access denied (403). Set folder sharing to "Anyone with the link can view" and check that your Google Drive API key allows this website domain.',
        };
      }
      if (metaRes.status === 429) {
        return {
          isValid: false,
          folderId,
          filesCount: 0,
          files: [],
          error:
            'Google Drive API rate limit exceeded (429). Please wait a moment and try syncing again.',
        };
      }
      return {
        isValid: false,
        folderId,
        filesCount: 0,
        files: [],
        error: `Google Drive API returned HTTP ${metaRes.status}. Verify the API key and folder permissions.`,
      };
    }

    const metaData = (await metaRes.json()) as {
      id: string;
      name: string;
      description?: string;
      mimeType?: string;
    };

    if (metaData.mimeType && metaData.mimeType !== 'application/vnd.google-apps.folder') {
      return {
        isValid: false,
        folderId,
        filesCount: 0,
        files: [],
        error:
          'The provided Google Drive link points to a single file rather than a folder. Please paste a Google Drive folder URL.',
      };
    }

    // 2. Query Files & Subfolders in Folder
    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent(
      'files(id,name,mimeType,size,webViewLink,webContentLink,thumbnailLink,iconLink,modifiedTime)'
    );
    const filesUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=100&orderBy=folder,name&includeItemsFromAllDrives=true&supportsAllDrives=true&key=${encodeURIComponent(
      effectiveApiKey
    )}`;

    const filesRes = await fetch(filesUrl);
    if (!filesRes.ok) {
      return {
        isValid: false,
        folderId,
        filesCount: 0,
        files: [],
        error: `Failed to list files inside Drive folder (HTTP ${filesRes.status}). Check folder sharing permissions.`,
      };
    }

    const filesJson = (await filesRes.json()) as { files?: any[] };
    const rawFiles = filesJson.files || [];

    // Store only lightweight file metadata in Supabase to protect the 500MB free-tier DB quota
    const parsedFiles: DriveFileItem[] = rawFiles.map((f: any) => {
      const isSubfolder = f.mimeType === 'application/vnd.google-apps.folder';
      const sizeNum = f.size ? parseInt(f.size, 10) : undefined;
      const defaultViewLink = isSubfolder
        ? `https://drive.google.com/drive/folders/${f.id}`
        : `https://drive.google.com/file/d/${f.id}/view`;

      return {
        id: f.id,
        name: f.name || (isSubfolder ? 'Subfolder' : 'Educational Resource'),
        mimeType: f.mimeType || 'application/octet-stream',
        fileExtension: getExtension(f.name || '', f.mimeType),
        sizeFormatted: isSubfolder ? 'Subfolder' : formatBytes(sizeNum),
        sizeBytes: sizeNum,
        webViewLink: f.webViewLink || defaultViewLink,
        webContentLink: isSubfolder
          ? undefined
          : f.webContentLink || getDriveDownloadUrl(f.id),
        thumbnailLink:
          f.thumbnailLink || (isSubfolder ? undefined : getDriveThumbnailUrl(f.id, 640)),
        iconLink: f.iconLink,
        lastModified: f.modifiedTime,
      };
    });

    return {
      isValid: true,
      folderId,
      name: metaData.name,
      suggestedName: metaData.name,
      description:
        metaData.description ||
        'Shared academic materials curated from JIECEP PUP Maragondon Campus Google Drive.',
      filesCount: parsedFiles.length,
      files: parsedFiles,
      isSimulated: false,
    };
  } catch (err: any) {
    return {
      isValid: false,
      folderId,
      filesCount: 0,
      files: [],
      error:
        err?.message ||
        'Unable to reach Google Drive API. Check your internet connection and Drive API key.',
    };
  }
}
