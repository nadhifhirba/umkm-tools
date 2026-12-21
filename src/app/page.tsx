'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Crate, Shelf } from '@/components/Shelf';
import { StockPanel } from '@/components/StockPanel';
import { useAppStore } from '@/lib/store';
import { formatDateTime, formatLongDay, isSameDay, rupiah } from '@/lib/receipt';

const firstItems = (lines: { name: string }[]) => {
  const names = lines.slice(0, 2).map((line) => {
    const words = line.name.split(' ');
    return words[0].length <= 3 && words[1] ? `${words[0]} ${words[1]}` : words[0];
  });
  return lines.length > 2 ? `${names.join(', ')}…` : names.join(', ');
};

export default function ShelfPage() {
  const transactions = useAppStore((s) => s.transactions);
  const items = useAppStore((s) => s.items);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openLow, setOpenLow] = useState<string | null>(null);
  const [openFrom, setOpenFrom] = useState(0);
  const [cleared, setCleared] = useState<{ id: string; name: string; stock: number; unit: string; before: number } | null>(null);
  const setStock = useAppStore((s) => s.setStock);
  const [lowOnly, setLowOnly] = useState(false);
  const [today, setToday] = useState('\u00a0');

  useEffect(() => {
    setToday(formatLongDay());
  }, []);

  const todayTx = transactions.filter((tx) => isSameDay(tx.date));
  const todayRevenue = todayTx.reduce((sum, tx) => sum + tx.total, 0);
  const low = items.filter((item) => item.stock <= item.min);
  const lowList = low;
  const openItem = items.find((item) => item.id === openLow) ?? null;

  useEffect(() => {
    if (openItem && openItem.stock > openItem.min) {
      setCleared({ id: openItem.id, name: openItem.name, stock: openItem.stock, unit: openItem.unit, before: openFrom });
      setOpenLow(null);
    }
  }, [openItem, openFrom]);

  const toggleLow = (id: string, stock: number) => {
    setSelectedId(null);
    setCleared(null);
    if (id === openLow) {
      setOpenLow(null);
      return;
    }
    setOpenFrom(stock);
    setOpenLow(id);
  };
  const selected = items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="stage">
      <h1 className="sr-only">Rak toko</h1>
      <section className="stage-top" aria-label="Pendapatan hari ini">
        <div className="till">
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
            {cleared ? (
              <p className="restock-done" role="status">
                <span>
                  {cleared.name} sudah aman, stok {cleared.stock}&nbsp;{cleared.unit}.
                </span>
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => {
                    setStock(cleared.id, cleared.before);
                    setCleared(null);
                  }}
                >
                  Batalkan
                </button>
              </p>
            ) : null}
            {lowList.length === 0 ? (
              <p className="empty-line">Semua rak masih aman.</p>
            ) : (
              <ul>
                {lowList.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="restock-row"
                      aria-expanded={item.id === openLow}
                      onClick={() => toggleLow(item.id, item.stock)}
                    >
                      <span className="restock-left" data-state={item.stock === 0 ? 'out' : item.stock <= item.min ? 'low' : 'ok'}>
                        {item.stock === 0 ? 'Habis' : <><small className="restock-sisa">Sisa</small>{item.stock}&nbsp;<small>{item.unit}</small></>}
                      </span>
                      <span className="restock-name">{item.name}</span>
                      {item.id === openLow ? null : <span className="restock-act">Isi stok</span>}
                    </button>
                    {item.id === openLow ? <StockPanel item={item} refill onClose={() => setOpenLow(null)} /> : null}
                  </li>
                ))}
              </ul>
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

      <Shelf
        items={items}
        lowOnly={lowOnly}
        keepId={selectedId}
        addLink
        gaugeKey
        renderItem={(item) => (
          <Crate
            key={item.id}
            item={item}
            selected={item.id === selectedId}
            onPick={(picked) => {
              setOpenLow(null);
              setCleared(null);
              setSelectedId(picked.id === selectedId ? null : picked.id);
            }}
          />
        )}
        openId={selected ? selected.id : null}
        renderPanel={(item) => <StockPanel item={item} onClose={() => setSelectedId(null)} />}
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
                    {tx.items.reduce((n, line) => n + line.qty, 0)}&nbsp;barang: {firstItems(tx.items)}
                  </span>
                  <span className="ledger-sub">
                    {formatDateTime(tx.date)}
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
