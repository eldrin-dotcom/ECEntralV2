import React from 'react';

export const LandscapeThumbnail: React.FC<{ imageUrl?: string; alt?: string }> = ({
  imageUrl,
  alt = 'Featured highlight cover',
}) => {
  if (imageUrl) {
    return (
      <div className="feature-thumbnail-container">
        <img
          src={imageUrl}
          alt={alt}
          className="feature-thumbnail-img"
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div className="feature-thumbnail-container branded-cover-placeholder" aria-hidden="true">
      <svg
        viewBox="0 0 320 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="landscape-svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="jiecepCoverBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#041566" />
            <stop offset="55%" stopColor="#0a2988" />
            <stop offset="100%" stopColor="#026aa7" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" fill="url(#jiecepCoverBg)" />
        {/* Subtle electronics PCB trace motif */}
        <g stroke="rgba(79, 195, 247, 0.22)" strokeWidth="1.2" strokeLinecap="round">
          <path d="M 18 32 H 74 L 92 50 H 126" />
          <circle cx="126" cy="50" r="3" fill="rgba(79, 195, 247, 0.35)" />
          <path d="M 18 128 H 64 L 84 108 H 116" />
          <circle cx="116" cy="108" r="3" fill="rgba(79, 195, 247, 0.35)" />
          <path d="M 302 36 H 246 L 228 54 H 196" />
          <circle cx="196" cy="54" r="3" fill="rgba(79, 195, 247, 0.35)" />
          <path d="M 302 124 H 252 L 232 104 H 204" />
          <circle cx="204" cy="104" r="3" fill="rgba(79, 195, 247, 0.35)" />
        </g>
      </svg>
      <img
        src="/LogoJIECEP.png"
        alt=""
        className="branded-cover-emblem"
        width={64}
        height={64}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
};
