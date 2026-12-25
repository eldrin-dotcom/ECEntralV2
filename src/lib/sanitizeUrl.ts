/**
 * Strict URL sanitizer preventing javascript:, vbscript:, data:, and protocol-relative injections.
 * Accepts only http:, https:, and (optionally) safe root-relative paths like /LogoJIECEP.png.
 */
export function sanitizeHttpUrl(
  rawUrl?: string | null,
  options: { allowRelative?: boolean } = {}
): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  // Reject control characters or whitespace tricks inside schemes
  // eslint-disable-next-line no-control-regex
  const cleaned = trimmed.replace(/[\u0000-\u001F\u007F]/g, '');

  if (options.allowRelative && cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Validates an optional CMS URL before persisting to Supabase.
 * Returns undefined for empty strings; throws a descriptive Error if a non-empty unsafe URL is passed.
 */
export function assertSafeOptionalUrl(
  rawUrl: string | undefined | null,
  fieldLabel: string,
  allowRelative = false
): string | undefined {
  if (!rawUrl || !rawUrl.trim()) return undefined;
  const safe = sanitizeHttpUrl(rawUrl, { allowRelative });
  if (!safe) {
    throw new Error(
      `Invalid ${fieldLabel}. Only secure http:// or https:// links${
        allowRelative ? ' (or local / asset paths)' : ''
      } are allowed.`
    );
  }
  return safe;
}
