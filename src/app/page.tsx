'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Crate, Shelf } from '@/components/Shelf';
import { StockPanel } from '@/components/StockPanel';
import { useAppStore } from '@/lib/store';
import { formatDateTime, formatLongDay, isSameDay, rupiah } from '@/lib/receipt';

export default function ShelfPage() {
  const transactions = useAppStore((s) => s.transactions);
  const items = useAppStore((s) => s.items);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lowOnly, setLowOnly] = useState(false);
  const [today, setToday] = useState('\u00a0');

  useEffect(() => {
    setToday(formatLongDay());
  }, []);

  const todayTx = transactions.filter((tx) => isSameDay(tx.date));
  const todayRevenue = todayTx.reduce((sum, tx) => sum + tx.total, 0);
  const low = items.filter((item) => item.stock <= item.min);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="stage">
      <h1 className="sr-only">Rak toko</h1>
      <section className="stage-top" aria-label="Pendapatan hari ini">
        <div className="till">
          <div className="till-art">
            <img
              src="/hero-1600.webp"
              srcSet="/hero-800.webp 800w, /hero-1600.webp 1600w"
              sizes="(min-width: 80rem) 440px, (min-width: 62rem) 650px, 160vw"
              width={1600}
              height={900}
              loading="eager"
              decoding="async"
              alt="Tiga krat hijau di atas rak kayu: botol, kaleng, dan satu toples besar."
            />
          </div>
          <p className="till-label">Penjualan hari ini, {today}</p>
          <p className="till-figure rise">{rupiah(todayRevenue)}</p>
          <p className="till-meta">{todayTx.length}&nbsp;struk, {todayTx.reduce((n, tx) => n + tx.items.reduce((m, l) => m + l.qty, 0), 0)}&nbsp;barang terjual</p>
          <Link href="/calculator" className="btn btn--primary till-go">
            Buka kasir
          </Link>
        </div>

        <aside className="stage-side">
          <section className="restock" aria-labelledby="kulakan-title">
            <h2 id="kulakan-title">Perlu kulakan</h2>
            {low.length === 0 ? (
              <p className="empty-line">Semua rak masih aman.</p>
            ) : (
              <>
              <ul>
                {low.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="restock-row"
                      aria-pressed={item.id === selectedId}
                      onClick={() => {
                        setLowOnly(false);
                        setSelectedId(item.id);
                      }}
                    >
                      <span>{item.name}</span>
                      <span className="restock-left">{item.stock === 0 ? 'Habis' : <>Sisa&nbsp;{item.stock}&nbsp;{item.unit}</>}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn--sm restock-go"
                onClick={() => {
                  setLowOnly(false);
                  setSelectedId(low[0].id);
                }}
              >
                Catat kulakan
              </button>
              </>
            )}
          </section>
        </aside>
      </section>

      <div className="chips" role="group" aria-label="Tampilkan rak">
        <button type="button" className="chip" aria-pressed={!lowOnly} onClick={() => setLowOnly(false)}>
          Semua barang
        </button>
        <button type="button" className="chip" aria-pressed={lowOnly} onClick={() => setLowOnly(true)} disabled={low.length === 0}>
          Stok tipis ({low.length})
        </button>
      </div>

      <p className="legend">Stok tipis = sisa sudah di batas yang diatur tiap barang (ubah di Katalog). Batang di sisi kiri tiap kotak menunjukkan seberapa penuh stoknya.</p>

      <Shelf
        items={items}
        lowOnly={lowOnly}
        addLink
        renderItem={(item) => (
          <Crate
            key={item.id}
            item={item}
            selected={item.id === selectedId}
            onPick={(picked) => setSelectedId(picked.id === selectedId ? null : picked.id)}
          />
        )}
        renderAfter={(item) => (item.id === selectedId && selected ? <StockPanel item={selected} onClose={() => setSelectedId(null)} /> : null)}
      />

      <section className="section section--full" aria-labelledby="struk-title">
        <div className="section-head">
          <h2 id="struk-title" className="section-title">Struk terakhir</h2>
          <Link href="/history" className="section-link">
            Semua riwayat
          </Link>
        </div>
        {transactions.length === 0 ? (
          <p className="empty-line">Belum ada struk. Simpan struk pertama dari Kasir.</p>
        ) : (
          <ul className="ledger">
            {transactions.slice(0, 4).map((tx) => (
              <li className="ledger-row" key={tx.id}>
                <div className="ledger-what">
                  <span className="ledger-title">{tx.customerName || 'Pelanggan umum'}</span>
                  <span className="ledger-sub">
                    {tx.items.reduce((n, line) => n + line.qty, 0)}&nbsp;barang, {formatDateTime(tx.date)}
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
