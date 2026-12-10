import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import { Nav } from '@/components/Nav';
import { Seed } from '@/components/Seed';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rak — stok peti dan kasir toko kelontong',
  description:
    'Rak untuk toko kelontong: jumlah stok tertera di tiap peti, barang barang tipis bertanda merah, ketuk peti untuk menjual atau menambah stok.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1e5631' };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <a href="#main" className="skip-link">
          Langsung ke isi halaman
        </a>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="wordmark" aria-label="Rak, ke beranda">
              Rak<span className="wordmark-dot" aria-hidden="true" />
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
