import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'HireFlow — Hiring, beautifully orchestrated', template: '%s · HireFlow' },
  description:
    'HireFlow connects companies and candidates: job listings, CV uploads, a drag-and-drop hiring pipeline, interview scheduling and email notifications.',
};

export const viewport: Viewport = { themeColor: '#06070b', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
