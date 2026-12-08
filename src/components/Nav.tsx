'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Beranda' },
  { href: '/calculator', label: 'Kasir' },
  { href: '/items', label: 'Katalog' },
  { href: '/history', label: 'Riwayat' },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Navigasi utama">
      {links.map((link) => (
        <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
