import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BranchFlow - AI-Powered Git Workflow',
  description: 'Level up your Git game with AI-powered branch names, PR descriptions, and flow analytics',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="scanline">{children}</body>
    </html>
  );
}
