'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { rupiah, stockState, type CatalogItem } from '@/lib/receipt';
import { useAppStore } from '@/lib/store';

const quick = [6, 12, 24];

export function StockPanel({ item, onClose }: { item: CatalogItem; onClose: () => void }) {
  const setStock = useAppStore((s) => s.setStock);
  const state = stockState(item.stock, item.min);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [item.id]);

  return (
    <section ref={box} className="panel panel--inline" aria-label={`Stok ${item.name}`} data-state={state}>
      <div className="panel-top">
        <div>
          <h2 className="panel-title">{item.name}</h2>
          <p className="panel-price">Harga jual {rupiah(item.price)}</p>
        </div>
        <button type="button" className="btn btn--sm" onClick={onClose}>
          Tutup
        </button>
      </div>

      <div className="count-row">
        <button type="button" className="step" aria-label="Kurangi stok 1" onClick={() => setStock(item.id, item.stock - 1)} disabled={item.stock === 0}>
          &minus;
        </button>
        <p className="count-fig" aria-live="polite">
          <span className="count-num">{item.stock}</span>
          <span className="count-unit">{item.unit}</span>
        </p>
        <button type="button" className="step" aria-label="Tambah stok 1" onClick={() => setStock(item.id, item.stock + 1)} disabled={item.stock >= 99999}>
          +
        </button>
      </div>

      <p className="panel-note" data-state={state}>
        {state === 'ok' ? `Aman. Ditandai tipis kalau tinggal ${item.min} ${item.unit} atau kurang.` : state === 'low' ? `Stok tipis: tinggal ${item.stock}, batasnya ${item.min} ${item.unit}. Waktunya kulakan.` : 'Habis. Tidak bisa dijual sampai stok masuk.'}
      </p>

      <div className="quick" role="group" aria-label="Barang masuk">
        <span className="quick-label">Barang masuk</span>
        {quick.map((n) => (
          <button key={n} type="button" className="btn btn--sm" onClick={() => setStock(item.id, item.stock + n)}>
            +{n}
          </button>
        ))}
      </div>

      <Link href="/items" className="section-link">
        Ubah harga atau batas di Katalog
      </Link>
    </section>
  );
}
