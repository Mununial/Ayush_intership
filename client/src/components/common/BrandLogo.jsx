import React from 'react';

export default function BrandLogo({ variant = 'light', compact = false }) {
  const isDarkSurface = variant === 'dark';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex items-center justify-center rounded-lg overflow-hidden shrink-0 ${
          isDarkSurface ? 'bg-white p-1' : 'bg-white border border-skybrand-200/80/80 p-0.5'
        } ${compact ? 'h-9 w-9' : 'h-10 w-10'}`}
      >
        <img
          src="/images/ayush-logo.png"
          alt="Ayush Technologies Logo"
          className="h-full w-full object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-[0.06em] ${compact ? 'text-sm' : 'text-[15px]'} ${
            isDarkSurface ? 'text-white' : 'text-[#0C4A6E]'
          }`}
        >
          AYUSH
        </span>
        <span
          className={`font-semibold tracking-[0.2em] text-[10px] mt-0.5 ${
            isDarkSurface ? 'text-skybrand-100' : 'text-skybrand-600'
          }`}
        >
          TECHNOLOGIES
        </span>
      </span>
    </span>
  );
}
