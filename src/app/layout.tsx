import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Barlow_Condensed, IBM_Plex_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import './globals.css';

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-barlow',
  display: 'swap',
});

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'UMKM Tools — buku kas rak toko',
  description:
    'Kasir, katalog, dan riwayat struk untuk warung kecil. Pendapatan hari ini terbaca dari rak, bukan dari laporan panjang.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#211d17' };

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
        <footer className="foot">
          <div className="foot-inner">
            <span>UMKM Tools, buku kas untuk warung dan toko kecil.</span>
            <span>Semua catatan tersimpan di perangkat ini.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
