import type { Metadata } from 'next';
import Nav from './nav';
import './globals.css';

export const metadata: Metadata = { title: 'HireFlow', description: 'Recruitment management for recruiters and candidates' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}
