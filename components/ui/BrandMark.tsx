import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-6 w-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 3L31 18L18 33L5 18L18 3Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M18 9L25 18L18 27L11 18L18 9Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.7"
      />
      <circle cx="18" cy="18" r="1.6" fill="currentColor" />
    </svg>
  );
}
