'use client';

import React from 'react';

interface ArcadeCardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  glow?: boolean;
}

export default function ArcadeCard({ children, title, className = '', glow = false }: ArcadeCardProps) {
  return (
    <div className={`arcade-card ${glow ? 'pulse-glow' : ''} ${className}`}>
      {title && (
        <h3 className="text-arcade-yellow font-bold text-xl mb-4 glow-text uppercase tracking-wide">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}
