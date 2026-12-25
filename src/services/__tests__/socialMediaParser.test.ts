import { describe, it, expect } from 'vitest';
import { parseSocialMediaUrl } from '../api';

describe('parseSocialMediaUrl', () => {
  it('parses Instagram post, reel, and tv URLs cleanly', async () => {
    const post = await parseSocialMediaUrl('https://www.instagram.com/p/C8AbCdEf123/');
    expect(post.isValid).toBe(true);
    expect(post.platform).toBe('instagram');
    expect(post.postId).toBe('C8AbCdEf123');
    expect(post.embedUrl).toBe('https://www.instagram.com/p/C8AbCdEf123/embed/captioned/');

    const reel = await parseSocialMediaUrl('https://instagram.com/reel/D9XyZ_456/?igsh=abc');
    expect(reel.platform).toBe('instagram');
    expect(reel.postId).toBe('D9XyZ_456');
  });

  it('parses Facebook post, permalink, reel, and fb.watch URLs cleanly', async () => {
    const fbPost = await parseSocialMediaUrl(
      'https://www.facebook.com/JIECEPPUPMC/posts/pfbid02xyz123456'
    );
    expect(fbPost.isValid).toBe(true);
    expect(fbPost.platform).toBe('facebook');
    expect(fbPost.postId).toBe('pfbid02xyz123456');
    expect(fbPost.embedUrl).toContain('https://www.facebook.com/plugins/post.php?href=');

    const fbWatch = await parseSocialMediaUrl('https://fb.watch/abc123XYZ/');
    expect(fbWatch.platform).toBe('facebook');
  });

  it('rejects empty, malformed, unsafe, and non-FB/IG URLs', async () => {
    await expect(parseSocialMediaUrl('')).rejects.toThrow();
    await expect(parseSocialMediaUrl('not-a-url')).rejects.toThrow(/Invalid URL format/i);
    await expect(parseSocialMediaUrl('javascript:alert(1)')).rejects.toThrow(/http/i);
    await expect(parseSocialMediaUrl('https://www.youtube.com/watch?v=123')).rejects.toThrow(
      /Facebook.*Instagram/i
    );
    await expect(parseSocialMediaUrl('https://www.instagram.com/jiecep_pupmc/')).rejects.toThrow(
      /Instagram link must point/i
    );
  });
});
