import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import { Nav } from '@/components/Nav';
import { Mark, Wordmark } from '@/components/logo';
import { Seed } from '@/components/Seed';
import { SwRegister } from '@/components/sw-register';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Stok · Rak', template: '%s · Rak' },
  description:
    'Rak untuk toko kelontong: jumlah stok tertera di tiap kotak, barang yang menipis bertanda merah, ketuk barang untuk menjual atau menambah stok.',
  appleWebApp: { capable: true, title: 'Rak', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1e5631', viewportFit: 'cover' };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SwRegister />
        <a href="#main" className="skip-link">
          Langsung ke isi halaman
        </a>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="wordmark" aria-label="Rak, ke beranda">
              <Mark className="wordmark-mark" />
              <Wordmark className="wordmark-word" />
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
