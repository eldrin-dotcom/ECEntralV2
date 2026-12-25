import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  extractDriveFolderId,
  extractDriveFileId,
  formatBytes,
  getExtension,
  getDriveThumbnailUrl,
  getDrivePreviewUrl,
  getDriveDownloadUrl,
  validateAndFetchDriveFolder,
} from '../googleDriveService';

describe('googleDriveService URL & metadata helpers', () => {
  it('extracts Google Drive folder IDs from supported URL formats and raw IDs', () => {
    expect(
      extractDriveFolderId('https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz')
    ).toBe('1AbCdEfGhIjKlMnOpQrStUvWxYz');

    expect(
      extractDriveFolderId(
        'https://drive.google.com/drive/u/0/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz?usp=sharing'
      )
    ).toBe('1AbCdEfGhIjKlMnOpQrStUvWxYz');

    expect(
      extractDriveFolderId('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz')
    ).toBe('1AbCdEfGhIjKlMnOpQrStUvWxYz');

    expect(extractDriveFolderId('1AbCdEfGhIjKlMnOpQrStUvWxYz')).toBe(
      '1AbCdEfGhIjKlMnOpQrStUvWxYz'
    );

    expect(extractDriveFolderId('')).toBeNull();
    expect(extractDriveFolderId('https://example.com/not-a-drive-link')).toBeNull();
  });

  it('extracts Google Drive file IDs and rejects folder links', () => {
    expect(
      extractDriveFileId('https://drive.google.com/file/d/1XyZ_9876543210abc/view?usp=sharing')
    ).toBe('1XyZ_9876543210abc');

    expect(
      extractDriveFileId('https://docs.google.com/presentation/d/1SlideId_1234567890/edit')
    ).toBe('1SlideId_1234567890');

    expect(
      extractDriveFileId('https://drive.google.com/uc?export=download&id=1DownloadId_123456')
    ).toBe('1DownloadId_123456');

    expect(
      extractDriveFileId('https://drive.google.com/drive/folders/1FolderId_1234567890')
    ).toBeNull();

    expect(extractDriveFileId('https://example.com/file.pdf')).toBeNull();
  });

  it('formats byte sizes cleanly', () => {
    expect(formatBytes(undefined)).toBe('Unknown Size');
    expect(formatBytes(0)).toBe('Unknown Size');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.0 MB');
    expect(formatBytes(1.5 * 1024 * 1024 * 1024)).toBe('1.50 GB');
  });

  it('parses file extensions and MIME type fallbacks', () => {
    expect(getExtension('Module 1', 'application/vnd.google-apps.folder')).toBe('folder');
    expect(getExtension('Circuits_Lab1.PDF')).toBe('pdf');
    expect(getExtension('Lecture Slides', 'application/vnd.google-apps.presentation')).toBe('pptx');
    expect(getExtension('Spreadsheet', 'application/vnd.google-apps.spreadsheet')).toBe('xlsx');
    expect(getExtension('UnknownFile')).toBe('file');
  });

  it('builds thumbnail, preview, and download URLs properly', () => {
    expect(getDriveThumbnailUrl('abc123', 480)).toBe(
      'https://drive.google.com/thumbnail?id=abc123&sz=w480'
    );
    expect(getDrivePreviewUrl('abc123')).toBe('https://drive.google.com/file/d/abc123/preview');
    expect(getDrivePreviewUrl('folder123', true)).toBe(
      'https://drive.google.com/embeddedfolderview?id=folder123#grid'
    );
    expect(getDriveDownloadUrl('abc123')).toBe(
      'https://drive.google.com/uc?export=download&id=abc123'
    );
  });
});

describe('validateAndFetchDriveFolder', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects invalid URLs without making network calls', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const res = await validateAndFetchDriveFolder('https://not-google.com/abc', 'AIzaSyFakeValidKey123456');
    expect(res.isValid).toBe(false);
    expect(res.files).toEqual([]);
    expect(res.error).toContain('Invalid Google Drive link format');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('returns an actionable error when Drive API key is missing or placeholder', async () => {
    const res = await validateAndFetchDriveFolder(
      'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz',
      'your_api_key_here'
    );
    expect(res.isValid).toBe(false);
    expect(res.filesCount).toBe(0);
    expect(res.error).toContain('VITE_GOOGLE_DRIVE_API_KEY');
  });

  it('surfaces clear permission errors on 403 and 404 responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 403 }));
    const forbidden = await validateAndFetchDriveFolder(
      'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz',
      'AIzaSyTestKey1234567890'
    );
    expect(forbidden.isValid).toBe(false);
    expect(forbidden.error).toContain('403');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 404 }));
    const notFound = await validateAndFetchDriveFolder(
      'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz',
      'AIzaSyTestKey1234567890'
    );
    expect(notFound.isValid).toBe(false);
    expect(notFound.error).toContain('404');
  });

  it('rejects single-file links that are not Drive folders', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: '1AbCdEfGhIjKlMnOpQrStUvWxYz',
          name: 'Syllabus.pdf',
          mimeType: 'application/pdf',
        }),
        { status: 200 }
      )
    );

    const res = await validateAndFetchDriveFolder(
      'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz',
      'AIzaSyTestKey1234567890'
    );
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('single file');
  });

  it('maps live folder metadata, PDFs, and nested subfolders accurately', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: '1AbCdEfGhIjKlMnOpQrStUvWxYz',
            name: 'ECE 211 Electronics 1',
            mimeType: 'application/vnd.google-apps.folder',
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            files: [
              {
                id: 'sub123',
                name: 'Lab Manuals',
                mimeType: 'application/vnd.google-apps.folder',
              },
              {
                id: 'pdf456',
                name: 'Module 01 - Semiconductors.pdf',
                mimeType: 'application/pdf',
                size: '2097152',
              },
            ],
          }),
          { status: 200 }
        )
      );

    const res = await validateAndFetchDriveFolder(
      'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz',
      'AIzaSyTestKey1234567890'
    );

    expect(res.isValid).toBe(true);
    expect(res.isSimulated).toBe(false);
    expect(res.name).toBe('ECE 211 Electronics 1');
    expect(res.filesCount).toBe(2);

    expect(res.files[0]).toMatchObject({
      id: 'sub123',
      fileExtension: 'folder',
      sizeFormatted: 'Subfolder',
      webContentLink: undefined,
    });
    expect(res.files[1]).toMatchObject({
      id: 'pdf456',
      fileExtension: 'pdf',
      sizeFormatted: '2.0 MB',
      webContentLink: 'https://drive.google.com/uc?export=download&id=pdf456',
      thumbnailLink: 'https://drive.google.com/thumbnail?id=pdf456&sz=w640',
    });
  });
});
