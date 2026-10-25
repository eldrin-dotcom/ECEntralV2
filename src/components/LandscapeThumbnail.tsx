import React from 'react';

export const LandscapeThumbnail: React.FC<{ imageUrl?: string; alt?: string }> = ({
  imageUrl,
  alt = 'Feature thumbnail',
}) => {
  if (imageUrl) {
    return (
      <div className="feature-thumbnail-container">
        <img src={imageUrl} alt={alt} className="feature-thumbnail-img" />
      </div>
    );
  }

  return (
    <div className="feature-thumbnail-container" aria-hidden="true">
      <svg
        viewBox="0 0 320 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="landscape-svg"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#89C4F4" />
            <stop offset="60%" stopColor="#CBE4F9" />
            <stop offset="100%" stopColor="#EFF7FD" />
          </linearGradient>
          <linearGradient id="hillBackGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8DC727" />
            <stop offset="100%" stopColor="#6EA419" />
          </linearGradient>
          <linearGradient id="hillFrontGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7EBA1F" />
            <stop offset="100%" stopColor="#588612" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="320" height="160" fill="url(#skyGrad)" />

        {/* Clouds */}
        <g fill="#FFFFFF" fillOpacity="1">
          {/* Cloud Left */}
          <path d="M 60 48 Q 60 40 68 40 Q 72 34 80 34 Q 88 34 92 40 Q 98 40 98 48 Q 98 54 90 54 L 66 54 Q 60 54 60 48 Z" />
          {/* Cloud Center */}
          <path d="M 145 36 Q 145 28 153 28 Q 158 20 168 20 Q 178 20 183 28 Q 190 28 190 36 Q 190 44 180 44 L 153 44 Q 145 44 145 36 Z" />
          {/* Cloud Right */}
          <path d="M 235 44 Q 235 36 243 36 Q 248 30 256 30 Q 264 30 268 36 Q 275 36 275 44 Q 275 50 268 50 L 242 50 Q 235 50 235 44 Z" />
        </g>

        {/* Rolling Hills Background */}
        <path
          d="M -20 160 L -20 115 Q 40 85 110 110 Q 170 130 230 100 Q 280 80 340 105 L 340 160 Z"
          fill="url(#hillBackGrad)"
        />

        {/* Rolling Hills Foreground */}
        <path
          d="M -20 160 L -20 135 Q 50 110 120 130 Q 190 145 250 115 Q 295 95 340 120 L 340 160 Z"
          fill="url(#hillFrontGrad)"
        />
      </svg>
    </div>
  );
};
