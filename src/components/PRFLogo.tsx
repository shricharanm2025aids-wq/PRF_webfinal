import React from 'react';

interface PRFLogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function PRFLogo({ className = '', showText = true, size = 'md' }: PRFLogoProps) {
  const sizes = {
    sm: { icon: 24, text: 'text-lg' },
    md: { icon: 32, text: 'text-xl' },
    lg: { icon: 40, text: 'text-2xl' },
  };

  const iconSize = sizes[size].icon;
  const textSize = sizes[size].text;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* Leaf shape */}
        <path
          d="M20 4C20 4 8 8 8 20C8 28 12 34 20 36C28 34 32 28 32 20C32 8 20 4 20 4Z"
          fill="#4a7c59"
        />
        {/* Leaf vein */}
        <path
          d="M20 6L20 34M20 12C16 14 12 16 12 20C12 24 14 28 20 32M20 12C24 14 28 16 28 20C28 24 26 28 20 32"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.6"
        />
      </svg>
      {showText && (
        <span className={`${textSize} tracking-tight text-[#2c3e2d] whitespace-nowrap`} style={{ fontWeight: 600 }}>
          PRF Technology
        </span>
      )}
    </div>
  );
}
