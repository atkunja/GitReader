'use client';

import React from 'react';

interface PixelButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}

export default function PixelButton({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  type = 'button',
  className = '',
}: PixelButtonProps) {
  const variants = {
    primary: 'border-arcade-cyan text-arcade-cyan hover:bg-arcade-cyan hover:text-arcade-dark',
    secondary: 'border-arcade-purple text-arcade-purple hover:bg-arcade-purple hover:text-white',
    success: 'border-arcade-green text-arcade-green hover:bg-arcade-green hover:text-arcade-dark',
    danger: 'border-arcade-pink text-arcade-pink hover:bg-arcade-pink hover:text-white',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`pixel-button ${variants[variant]} ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
}
