'use client';

import { useEffect, useRef, useState } from 'react';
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
  const [today, setToday] = useState('\u00a0');
  const side = useRef<HTMLElement>(null);

  useEffect(() => {
    setToday(new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()));
  }, []);

  useEffect(() => {
    if (selectedId) side.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  const todayTx = transactions.filter((tx) => isSameDay(tx.date));
  const todayRevenue = todayTx.reduce((sum, tx) => sum + tx.total, 0);
  const low = items.filter((item) => item.stock <= item.min);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="stage">
      <h1 className="sr-only">Rak toko</h1>
      <section className="stage-top" aria-label="Pendapatan hari ini">
        <div className="till">
          <p className="till-label">Masuk hari ini, {today}</p>
          <p className="till-figure rise">{rupiah(todayRevenue)}</p>
          <p className="till-meta">{todayTx.length}&nbsp;struk</p>
          <Link href="/calculator" className="btn btn--primary till-go">
            Buka kasir
          </Link>
        </div>

        <aside className="stage-side" ref={side}>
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
                        <span className="restock-left">Sisa&nbsp;{item.stock}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </aside>
      </section>

      <div className="chips" role="group" aria-label="Tampilkan rak">
        <button type="button" className="chip" aria-pressed={!lowOnly} onClick={() => setLowOnly(false)}>
          Semua barang
        </button>
        <button type="button" className="chip chip--alert" aria-pressed={lowOnly} onClick={() => setLowOnly(true)} disabled={low.length === 0}>
          Tipis ({low.length})
        </button>
      </div>

      <Shelf
        items={items}
        lowOnly={lowOnly}
        emptySlot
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
