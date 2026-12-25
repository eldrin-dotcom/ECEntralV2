import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { FeatureItem } from '../types';
import { sanitizeHttpUrl } from '../lib/sanitizeUrl';

interface SocialEmbedViewProps {
  feature: FeatureItem;
}

export const SocialEmbedView: React.FC<SocialEmbedViewProps> = ({ feature }) => {
  const [embedFailed, setEmbedFailed] = useState(false);
  const [isIframeLoading, setIsIframeLoading] = useState(true);

  const isFB = feature.platform === 'facebook' || feature.originalUrl?.includes('facebook');
  const isIG = feature.platform === 'instagram' || feature.originalUrl?.includes('instagram');
  const postUrl = sanitizeHttpUrl(feature.originalUrl || feature.link);

  // Render iframe URL for official embeds
  let iframeSrc = '';
  if (isIG && feature.postId) {
    iframeSrc = `https://www.instagram.com/p/${feature.postId}/embed/captioned/`;
  } else if (isFB && postUrl) {
    iframeSrc = `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(
      postUrl
    )}&show_text=true&width=500`;
  }

  if (!postUrl) return null;

  return (
    <div className="social-embed-container">
      {/* Platform Badge */}
      <div className="social-embed-header">
        <span className={`social-platform-badge ${isFB ? 'fb' : isIG ? 'ig' : 'custom'}`}>
          {isFB ? 'Facebook Official Embed' : isIG ? 'Instagram Official Embed' : 'Social Spotlight'}
        </span>
        <a
          href={postUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="social-open-orig-btn"
          title="Open original post"
        >
          <ExternalLink size={14} /> Open Original Post
        </a>
      </div>

      {/* Embed Iframe with Error & Loading states */}
      {iframeSrc && !embedFailed ? (
        <div className="embed-frame-wrapper">
          {isIframeLoading && (
            <div className="embed-loading-indicator">
              <span className="embed-loading-spinner" />
              <span>Connecting to {isFB ? 'Facebook' : 'Instagram'}...</span>
            </div>
          )}
          <iframe
            src={iframeSrc}
            title={feature.title}
            className="social-iframe"
            referrerPolicy="no-referrer"
            onLoad={() => setIsIframeLoading(false)}
            onError={() => setEmbedFailed(true)}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          />
        </div>
      ) : (
        /* Graceful Integrated Fallback Card */
        <div className="embed-fallback-card glass-card">
          <div className="fallback-badge-row">
            <span className={`social-platform-badge ${isFB ? 'fb' : isIG ? 'ig' : 'custom'}`}>
              {isFB ? 'Facebook Post' : isIG ? 'Instagram Post' : 'Social Link'}
            </span>
            <span className="fallback-note">
              Live preview unavailable or restricted by platform
            </span>
          </div>

          <h4 className="fallback-title">{feature.displayTitle || feature.title}</h4>
          <p className="fallback-caption">{feature.caption || feature.content}</p>

          <div className="fallback-cta-row">
            <a
              href={postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-btn"
            >
              <ExternalLink size={16} /> View Post on{' '}
              {isFB ? 'Facebook' : isIG ? 'Instagram' : 'Social Media'}
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
