import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import { Nav } from '@/components/Nav';
import { Seed } from '@/components/Seed';
import { SwRegister } from '@/components/sw-register';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rak — stok dan kasir toko kelontong',
  description:
    'Rak untuk toko kelontong: jumlah stok tertera di tiap kotak, barang yang menipis bertanda merah, ketuk barang untuk menjual atau menambah stok.',
  appleWebApp: { capable: true, title: 'Rak', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png' },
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
              <svg className="wordmark-mark" width="34" height="30" viewBox="0 0 34 30" aria-hidden="true" focusable="false">
                <rect x="1" y="1" width="32" height="28" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <rect x="5" y="19" width="24" height="6" fill="currentColor" />
                <rect x="5" y="11" width="16" height="6" fill="currentColor" />
                <rect x="5" y="4" width="9" height="5" fill="currentColor" />
              </svg>
              Rak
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
