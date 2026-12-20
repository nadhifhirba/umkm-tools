'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { restockSteps, rupiah, stockState, type CatalogItem } from '@/lib/receipt';
import { useAppStore } from '@/lib/store';

const usualRefill = (item: CatalogItem) => {
  const steps = restockSteps(item);
  return steps.find((n) => item.stock + n > item.min) ?? steps[steps.length - 1];
};

export function StockPanel({ item, refill = false, onClose }: { item: CatalogItem; refill?: boolean; onClose: () => void }) {
  const setStock = useAppStore((s) => s.setStock);
  const state = stockState(item.stock, item.min);
  const box = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState(String(item.stock));
  const [typing, setTyping] = useState(false);
  const [lastIn, setLastIn] = useState<number | null>(null);
  const [amount, setAmount] = useState(() => usualRefill(item));

  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    setLastIn(null);
  }, [item.id]);

  useEffect(() => {
    if (!typing) setDraft(String(item.stock));
  }, [item.stock, typing]);

  const put = (next: number) => setStock(item.id, Math.min(99999, Math.max(0, next)));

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

      {refill ? (
        <div className="refill" role="group" aria-labelledby={`refill-${item.id}`}>
          <p className="quick-label" id={`refill-${item.id}`}>
            Barang masuk
          </p>
          <div className="count-row">
            <button
              type="button"
              className="step"
              aria-label="Kurangi barang masuk 1"
              onClick={() => setAmount((n) => Math.max(1, n - 1))}
              disabled={amount <= 1}
            >
              &minus;
            </button>
            <p className="count-fig">
              <span className="count-num" aria-live="polite">
                {amount}
              </span>
              <span className="count-unit">{item.unit} masuk</span>
            </p>
            <button type="button" className="step" aria-label="Tambah barang masuk 1" onClick={() => setAmount((n) => Math.min(9999, n + 1))}>
              +
            </button>
          </div>
          <button type="button" className="btn btn--primary refill-go" onClick={() => put(item.stock + amount)}>
            Masukkan {amount}&nbsp;{item.unit}, jadi {Math.min(99999, item.stock + amount)}
          </button>
        </div>
      ) : null}

      <p className="count-label" id={`count-${item.id}`}>
        Stok sekarang
      </p>
      <div className="count-row">
        <button type="button" className="step" aria-label="Kurangi stok 1" onClick={() => put(item.stock - 1)} disabled={item.stock === 0}>
          &minus;
        </button>
        <label className="count-fig">
          <input
            className="count-num"
            inputMode="numeric"
            autoComplete="off"
            aria-labelledby={`count-${item.id}`}
            value={draft}
            onFocus={(e) => {
              setTyping(true);
              e.currentTarget.select();
            }}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 5);
              setDraft(digits);
              if (digits) put(Number(digits));
            }}
            onBlur={() => {
              setTyping(false);
              setDraft(String(item.stock));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
          <span className="count-unit">{item.unit}</span>
        </label>
        <button type="button" className="step" aria-label="Tambah stok 1" onClick={() => put(item.stock + 1)} disabled={item.stock >= 99999}>
          +
        </button>
      </div>

      <p className="panel-note" data-state={state} aria-live="polite">
        {state === 'ok'
          ? `Aman. Tipis kalau tinggal ${item.min} ${item.unit}.`
          : state === 'low'
            ? `Tipis. Batasnya ${item.min} ${item.unit}.`
            : 'Habis. Belum bisa dijual.'}
      </p>

      {refill ? null : (
        <>
          <p className="quick-label" id={`in-${item.id}`}>
            Barang masuk
          </p>
          <div className="quick" role="group" aria-labelledby={`in-${item.id}`}>
            {restockSteps(item).map((n) => (
              <button
                key={n}
                type="button"
                className="btn quick-btn"
                onClick={() => {
                  put(item.stock + n);
                  setLastIn(n);
                }}
              >
                +{n}
                <span className="sr-only"> {item.unit}</span>
              </button>
            ))}
          </div>
          {lastIn ? (
            <p className="quick-done" role="status">
              <span>
                Masuk {lastIn} {item.unit}.
              </span>
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  put(item.stock - lastIn);
                  setLastIn(null);
                }}
              >
                Batalkan
              </button>
            </p>
          ) : null}
        </>
      )}

      <Link href="/items" className="section-link panel-link">
        Ubah harga atau batas di Katalog
      </Link>
    </section>
  );
}
