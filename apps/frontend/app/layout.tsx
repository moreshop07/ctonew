import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Listing Agent - Operator UI',
  description: 'Intelligent listing management and automation platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
