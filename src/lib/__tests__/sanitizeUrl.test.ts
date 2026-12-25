import { describe, it, expect } from 'vitest';
import { sanitizeHttpUrl, assertSafeOptionalUrl } from '../sanitizeUrl';

describe('sanitizeHttpUrl', () => {
  it('accepts valid https and http URLs', () => {
    expect(sanitizeHttpUrl('https://jiecep.pup.edu.ph/path?a=1')).toBe(
      'https://jiecep.pup.edu.ph/path?a=1'
    );
    expect(sanitizeHttpUrl('  http://localhost:5173/test  ')).toBe('http://localhost:5173/test');
  });

  it('rejects dangerous schemes and protocol-relative injections', () => {
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBeUndefined();
    expect(sanitizeHttpUrl('JAVASCRIPT:alert(document.cookie)')).toBeUndefined();
    expect(sanitizeHttpUrl('java\u0000script:alert(1)')).toBeUndefined();
    expect(sanitizeHttpUrl('vbscript:msgbox(1)')).toBeUndefined();
    expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(sanitizeHttpUrl('//evil.example/phish')).toBeUndefined();
    expect(sanitizeHttpUrl('')).toBeUndefined();
    expect(sanitizeHttpUrl(null)).toBeUndefined();
  });

  it('supports safe root-relative asset paths only when allowRelative is true', () => {
    expect(sanitizeHttpUrl('/LogoJIECEP.png')).toBeUndefined();
    expect(sanitizeHttpUrl('/LogoJIECEP.png', { allowRelative: true })).toBe('/LogoJIECEP.png');
    expect(sanitizeHttpUrl('//evil.example/logo.png', { allowRelative: true })).toBeUndefined();
  });
});

describe('assertSafeOptionalUrl', () => {
  it('returns undefined for blank optional inputs', () => {
    expect(assertSafeOptionalUrl('', 'Cover Image')).toBeUndefined();
    expect(assertSafeOptionalUrl('   ', 'Cover Image')).toBeUndefined();
    expect(assertSafeOptionalUrl(undefined, 'Cover Image')).toBeUndefined();
  });

  it('returns normalized URL for valid links and throws on unsafe schemes', () => {
    expect(assertSafeOptionalUrl('https://forms.gle/abc123', 'Borrow Form')).toBe(
      'https://forms.gle/abc123'
    );

    expect(() => assertSafeOptionalUrl('javascript:alert(1)', 'Borrow Form')).toThrow(
      /Invalid Borrow Form/i
    );
  });
});
