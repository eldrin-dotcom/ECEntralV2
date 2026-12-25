import { describe, it, expect, vi, afterEach } from 'vitest';
import vercelRaw from '../../../vercel.json?raw';
import indexHtmlRaw from '../../../index.html?raw';
import navbarSrc from '../../components/Navbar.tsx?raw';
import mainSrc from '../../main.tsx?raw';
import searchModalSrc from '../../components/SearchModal.tsx?raw';
import { getStoredUser, setStoredUser, clearStoredSession } from '../../services/api';

describe('Mobile deployment, boot, and UI resilience guards', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('vercel.json excludes /assets/ and static files from SPA rewrite and disables HTML caching', () => {
    const cfg = JSON.parse(vercelRaw) as {
      headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
      rewrites: Array<{ source: string; destination: string }>;
    };

    expect(cfg.rewrites.length).toBeGreaterThan(0);
    const spaRewrite = cfg.rewrites[0];
    expect(spaRewrite.destination).toBe('/index.html');
    // Must never use blanket "/(.*)" which turns missing /assets/*.js into 200 text/html
    expect(spaRewrite.source).not.toBe('/(.*)');
    expect(spaRewrite.source).toContain('assets/');

    const noCacheSources = cfg.headers
      .filter((h) =>
        h.headers.some(
          (hdr) =>
            hdr.key.toLowerCase() === 'cache-control' &&
            hdr.value.toLowerCase().includes('no-cache')
        )
      )
      .map((h) => h.source);

    expect(noCacheSources).toContain('/');
    expect(noCacheSources).toContain('/index.html');
  });

  it('index.html sets dark fallback theme, viewport-fit=cover, and readyState-aware boot check', () => {
    expect(indexHtmlRaw).toContain('data-theme="dark"');
    expect(indexHtmlRaw).toContain('viewport-fit=cover');
    expect(indexHtmlRaw).toContain('name="theme-color"');
    expect(indexHtmlRaw).toContain('background-color: #041566');
    expect(indexHtmlRaw).toContain("document.readyState !== 'complete'");
  });

  it('Navbar.tsx guards mobile bottom sheet against desktop mousedown unmount race', () => {
    expect(navbarSrc).toContain('if (isMobile) return;');
    expect(navbarSrc).toContain('mobileSheetRef');
    expect(navbarSrc).toContain("onSelectTab('admin')");
  });

  it('main.tsx handles stale lazy chunks and SearchModal tracks mobile visualViewport above keyboard', () => {
    expect(mainSrc).toContain('vite:preloadError');
    expect(mainSrc).toContain('ErrorBoundary');
    expect(searchModalSrc).toContain('visualViewport');
    expect(searchModalSrc).toContain('search-modal-overlay');
  });

  it('localStorage session helpers never throw in restricted mobile WebViews/private mode', () => {
    const securityErr = new DOMException('The operation is insecure.', 'SecurityError');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw securityErr;
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw securityErr;
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw securityErr;
    });

    expect(() => getStoredUser()).not.toThrow();
    expect(getStoredUser()).toBeNull();
    expect(() =>
      setStoredUser({
        email: 'officer@pup.edu.ph',
        name: 'Officer',
        role: 'super_admin',
      })
    ).not.toThrow();
    expect(() => clearStoredSession()).not.toThrow();
  });
});
