import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Policy Helper',
  description: 'AI-powered company policy assistant',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}