'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Crate, Shelf } from '@/components/Shelf';
import { StockPanel } from '@/components/StockPanel';
import { useAppStore } from '@/lib/store';
import { formatDateTime, isSameDay, rupiah } from '@/lib/receipt';

export default function ShelfPage() {
  const transactions = useAppStore((s) => s.transactions);
  const items = useAppStore((s) => s.items);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lowOnly, setLowOnly] = useState(false);

  const todayTx = transactions.filter((tx) => isSameDay(tx.date));
  const todayRevenue = todayTx.reduce((sum, tx) => sum + tx.total, 0);
  const low = items.filter((item) => item.stock <= item.min);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="split" data-panel={selected ? 'open' : 'closed'}>
      <div className="split-main">
        <h1 className="rise">Rak toko</h1>

        <div className="chips" role="group" aria-label="Tampilkan rak">
          <button type="button" className="chip" aria-pressed={!lowOnly} onClick={() => setLowOnly(false)}>
            Semua barang
          </button>
          <button type="button" className="chip chip--alert" aria-pressed={lowOnly} onClick={() => setLowOnly(true)} disabled={low.length === 0}>
            Hampir habis ({low.length})
          </button>
        </div>

        <Shelf
          items={items}
          lowOnly={lowOnly}
          renderItem={(item) => (
            <Crate
              key={item.id}
              item={item}
              selected={item.id === selectedId}
              hint="atur stok"
              onPick={(picked) => setSelectedId(picked.id === selectedId ? null : picked.id)}
            />
          )}
        />

        <section className="section" aria-labelledby="struk-title">
          <div className="section-head">
            <h2 id="struk-title">Struk terakhir</h2>
            <Link href="/history" className="section-link">
              Semua riwayat
            </Link>
          </div>
          {transactions.length === 0 ? (
            <p className="empty-line">Belum ada struk. Simpan transaksi pertama dari Kasir.</p>
          ) : (
            <ul className="ledger">
              {transactions.slice(0, 4).map((tx) => (
                <li className="ledger-row" key={tx.id}>
                  <div className="ledger-what">
                    <span className="ledger-title">{tx.customerName || 'Pelanggan umum'}</span>
                    <span className="ledger-sub">
                      {tx.items.reduce((n, line) => n + line.qty, 0)} barang, {formatDateTime(tx.date)}
                    </span>
                  </div>
                  <span className="ledger-total">{rupiah(tx.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="split-side">
        <section className="till" aria-label="Pendapatan hari ini">
          <p className="till-label">Masuk hari ini</p>
          <p className="till-figure">{rupiah(todayRevenue)}</p>
          <p className="till-meta">{todayTx.length} struk</p>
          <Link href="/calculator" className="btn btn--primary btn--wide">
            Buka kasir
          </Link>
        </section>

        {selected ? (
          <StockPanel item={selected} onClose={() => setSelectedId(null)} />
        ) : (
          <section className="restock" aria-labelledby="kulakan-title">
            <h2 id="kulakan-title">Perlu kulakan</h2>
            {low.length === 0 ? (
              <p className="empty-line">Semua rak masih aman.</p>
            ) : (
              <ul>
                {low.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="restock-row" onClick={() => setSelectedId(item.id)}>
                      <span>{item.name}</span>
                      <span className="restock-left">Sisa {item.stock}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </aside>
    </div>
  );
}
