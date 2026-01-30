import React from 'react';
import { PRFLogo } from './PRFLogo';

interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="w-full text-center space-y-6">
      <div className="flex justify-center">
        <PRFLogo size="lg" />
      </div>
      <div className="space-y-2">
        <h1 className="text-[28px] tracking-tight text-[#2c3e2d]" style={{ fontWeight: 600 }}>
          {title}
        </h1>
        {subtitle && (
          <p className="text-[15px] text-[#6b7669] max-w-md mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
