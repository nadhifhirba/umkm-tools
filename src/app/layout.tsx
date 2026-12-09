import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Barlow_Condensed, IBM_Plex_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import { Seed } from '@/components/Seed';
import './globals.css';

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-barlow',
  display: 'swap',
});

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'UMKM Tools — stok rak dan kasir warung',
  description:
    'Rak toko yang bisa dioperasikan: stok terlihat di tiap peti, barang hampir habis ditandai merah, ketuk peti untuk menjual atau menambah stok.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#17130e' };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${barlow.variable} ${plex.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Langsung ke isi halaman
        </a>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="wordmark" aria-label="UMKM Tools, ke beranda">
              UMKM Tools
            </Link>
            <Nav />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="board">
          {children}
        </main>
        <Seed />
      </body>
    </html>
  );
}
