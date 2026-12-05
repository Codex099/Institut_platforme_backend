import React from "react";

export const DZFlag: React.FC<{ className?: string }> = ({ className = "w-4 h-3 rounded-[2px] shrink-0" }) => (
  <svg viewBox="0 0 36 24" className={className} aria-hidden="true">
    <rect width="18" height="24" x="0" y="0" fill="#006233" />
    <rect width="18" height="24" x="18" y="0" fill="#FFFFFF" />
    <path
      d="M21.2 8.2a5.2 5.2 0 1 0 0 7.6 4.1 4.1 0 1 1 0-7.6z"
      fill="#D21034"
    />
    <polygon
      points="21.5,9.9 22.1,11.6 23.9,11.6 22.4,12.6 23,14.3 21.5,13.2 20,14.3 20.6,12.6 19.1,11.6 20.9,11.6"
      fill="#D21034"
    />
  </svg>
);

export const FRFlag: React.FC<{ className?: string }> = ({ className = "w-4 h-3 rounded-[2px] shrink-0" }) => (
  <svg viewBox="0 0 36 24" className={className} aria-hidden="true">
    <rect width="12" height="24" x="0" y="0" fill="#002395" />
    <rect width="12" height="24" x="12" y="0" fill="#FFFFFF" />
    <rect width="12" height="24" x="24" y="0" fill="#ED2939" />
  </svg>
);

export const GBFlag: React.FC<{ className?: string }> = ({ className = "w-4 h-3 rounded-[2px] shrink-0" }) => (
  <svg viewBox="0 0 60 36" className={className} aria-hidden="true">
    <clipPath id="gb-clip">
      <rect width="60" height="36" />
    </clipPath>
    <g clipPath="url(#gb-clip)">
      <rect width="60" height="36" fill="#012169" />
      <path d="M0,0 L60,36 M60,0 L0,36" stroke="#FFFFFF" strokeWidth="7" />
      <path d="M0,0 L60,36 M60,0 L0,36" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 L30,36 M0,18 L60,18" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 L30,36 M0,18 L60,18" stroke="#C8102E" strokeWidth="6" />
    </g>
  </svg>
);
