'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/lib/store';
import { formatDateTime, isSameDay, rupiah } from '@/lib/receipt';

const racks = ['Makanan', 'Minuman', 'Jasa', 'Lainnya'];

export default function DashboardPage() {
  const transactions = useAppStore((s) => s.transactions);
  const items = useAppStore((s) => s.items);

  const todayTx = transactions.filter((tx) => isSameDay(tx.date));
  const todayRevenue = todayTx.reduce((sum, tx) => sum + tx.total, 0);
  const totalRevenue = transactions.reduce((sum, tx) => sum + tx.total, 0);

  const shelf = racks.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  }));
  const filled = shelf.filter((rack) => rack.items.length > 0).length;

  return (
    <div>
      <section className="hero">
        <div className="hero-copy settle">
          <h1>Hari ini di toko</h1>
          <p className="lede">Semua struk yang kamu simpan hari ini, dijumlahkan jadi satu angka di bawah.</p>
          <div className="hero-actions">
            <Link href="/calculator" className="btn btn--primary">
              Catat transaksi
            </Link>
            <Link href="/history" className="btn btn--quiet">
              Buka riwayat
            </Link>
          </div>
        </div>
        <div className="hero-figure settle" style={{ '--i': 1 } as CSSProperties}>
          <p className="label">Pendapatan hari ini</p>
          <p className="figure">{rupiah(todayRevenue)}</p>
          <p className="meta">
            {todayTx.length} struk hari ini, {items.length} barang di rak
          </p>
        </div>
      </section>

      <h2 className="sr-only">Ringkasan toko</h2>
      <div className="tally settle" style={{ '--i': 2 } as CSSProperties}>
        <div className="tally-cell">
          <span className="tally-value">{todayTx.length}</span>
          <span className="tally-label">Struk hari ini</span>
        </div>
        <div className="tally-cell">
          <span className="tally-value">{rupiah(totalRevenue)}</span>
          <span className="tally-label">Total pendapatan tersimpan</span>
        </div>
        <div className="tally-cell">
          <span className="tally-value">{items.length}</span>
          <span className="tally-label">Barang di rak</span>
        </div>
        <div className="tally-cell">
          <span className="tally-value">
            {filled} dari {racks.length}
          </span>
          <span className="tally-label">Rak terisi</span>
        </div>
      </div>

      <section className="section" aria-labelledby="rak-title">
        <div className="section-head">
          <h2 id="rak-title">Rak di toko</h2>
          <Link href="/items" className="section-link">
            Atur rak
          </Link>
        </div>
        <div className="rak-list rak-list--wall">
          {shelf.map((rack, index) => {
            const empty = rack.items.length === 0;
            return (
              <div className="rak" key={rack.category}>
                <div className="rak-head">
                  <h3 className="rak-name">
                    Rak {index + 1} · {rack.category}
                  </h3>
                  <span className="rak-count" data-empty={empty}>
                    {empty ? 'Rak kosong' : `${rack.items.length} barang`}
                  </span>
                </div>
                <div className="rak-row" data-empty={empty}>
                  {rack.items.slice(0, 4).map((item) => (
                    <div className="crate" key={item.id}>
                      <span className="crate-name">{item.name}</span>
                      <span className="tag">{rupiah(item.price)}</span>
                    </div>
                  ))}
                  {rack.items.length > 4 ? (
                    <span className="rak-empty">+{rack.items.length - 4} barang lain di rak ini</span>
                  ) : null}
                  {empty ? <span className="rak-empty">Belum ada barang, isi rak dari katalog.</span> : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section" aria-labelledby="struk-title">
        <div className="section-head">
          <h2 id="struk-title">Struk terakhir</h2>
          <Link href="/history" className="section-link">
            Semua struk
          </Link>
        </div>
        {transactions.length === 0 ? (
          <div className="empty">
            <strong>Belum ada struk</strong>
            <p>Struk pertama muncul di sini begitu transaksi disimpan dari kasir.</p>
            <Link href="/calculator" className="btn btn--sm">
              Buka kasir
            </Link>
          </div>
        ) : (
          <ul className="ledger">
            {transactions.slice(0, 5).map((tx) => (
              <li className="ledger-row" key={tx.id}>
                <div className="ledger-what">
                  <span className="ledger-title">{tx.items.length} barang</span>
                  <span className="ledger-sub">
                    {tx.customerName || 'Pelanggan umum'} · {formatDateTime(tx.date)}
                  </span>
                </div>
                <span className="ledger-total">{rupiah(tx.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
