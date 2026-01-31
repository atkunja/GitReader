'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavBarProps {
  username?: string;
  avatarUrl?: string;
}

export default function NavBar({ username, avatarUrl }: NavBarProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/branch-generator', label: 'Branch Gen' },
    { href: '/pr-generator', label: 'PR Gen' },
    { href: '/flow-health', label: 'Flow Health' },
  ];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  return (
    <nav className="border-b-2 border-arcade-purple bg-arcade-darker/90 backdrop-blur">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center space-x-2">
            <span className="text-2xl font-bold glow-text text-arcade-cyan">
              🎮 BRANCHFLOW
            </span>
          </Link>

          <div className="flex items-center space-x-6">
            {navItems.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-bold uppercase tracking-wide transition-colors ${
                  pathname === item.href
                    ? 'text-arcade-green glow-text'
                    : 'text-arcade-cyan hover:text-arcade-yellow'
                }`}
              >
                {item.label}
              </Link>
            ))}

            {username && (
              <div className="flex items-center space-x-3 ml-6 border-l-2 border-arcade-purple pl-6">
                {avatarUrl && (
                  <img
                    src={avatarUrl}
                    alt={username}
                    className="w-8 h-8 rounded-full border-2 border-arcade-cyan"
                  />
                )}
                <span className="text-arcade-cyan font-bold">{username}</span>
                <button
                  onClick={handleLogout}
                  className="text-xs text-arcade-pink hover:text-arcade-yellow transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
