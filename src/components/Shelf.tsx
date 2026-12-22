'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { racks, rupiah, stockState, type CatalogItem } from '@/lib/receipt';
import { PlusIcon } from '@/components/Icons';

type CrateProps = {
  item: CatalogItem;
  left?: number;
  inReceipt?: number;
  mode?: 'stock' | 'sell';
  selected?: boolean;
  full?: boolean;
  onPick: (item: CatalogItem) => void;
};

const GAUGE_SPAN = 3;

const fillOf = (left: number, min: number) => {
  const full = Math.max(1, min) * GAUGE_SPAN;
  return Math.min(1, Math.max(left / full, left > 0 ? 0.04 : 0));
};

const minAt = (min: number) => (min > 0 ? 1 / GAUGE_SPAN : 0);

const tieName = (name: string) => name.replace(/ (\S{1,5})$/, '\u00a0$1');

export function Crate({ item, left = item.stock, inReceipt = 0, mode = 'stock', selected = false, full = false, onPick }: CrateProps) {
  const state = stockState(left, item.min);
  const sell = mode === 'sell';
  const label = sell
    ? `${item.name}, ${rupiah(item.price)}, sisa ${left} ${item.unit}${full ? ', semua sudah di struk' : `${inReceipt ? `, ${inReceipt} di struk` : ''}, ketuk untuk menambah ke struk`}`
    : `${item.name}, sisa ${left} ${item.unit}, harga jual ${rupiah(item.price)}, ketuk untuk atur stok`;
  return (
    <button
      type="button"
      className="crate"
      data-state={state}
      data-mode={mode}
      data-selected={selected}
      data-full={sell && full ? true : undefined}
      style={{ '--fill': fillOf(left, item.min), '--min-at': minAt(item.min) } as React.CSSProperties}
      disabled={sell && state === 'out'}
      aria-disabled={sell && full ? true : undefined}
      onClick={() => (sell && full ? undefined : onPick(item))}
      aria-label={label}
    >
      {sell ? (
        <span className="crate-plus" aria-hidden="true">
          {inReceipt > 0 ? <span className="crate-qty">{inReceipt}</span> : <PlusIcon size={18} />}
        </span>
      ) : null}
      <span className="crate-name">{tieName(item.name)}</span>
      {sell ? (
        <>
          <span className="crate-price">{rupiah(item.price)}</span>
          <span className="crate-left">
            {full ? (
              <span className="crate-held">Semua sudah di struk</span>
            ) : (
              <>
                {state === 'out' ? <span className="crate-warn">Habis</span> : <span>Sisa {left} {item.unit}{state === 'low' ? <span className="crate-warn">, tipis</span> : null}</span>}
                {inReceipt > 0 ? <span className="crate-held">di struk {inReceipt}</span> : null}
              </>
            )}
          </span>
        </>
      ) : (
        <>
          <span className="crate-count">
            <span className="crate-num">{left}</span>
            <span className="crate-unit">
              {item.unit}
              {state === 'out' ? <span className="crate-warn">, habis</span> : state === 'low' ? <span className="crate-warn">, tipis</span> : null}
            </span>
          </span>
          <span className="crate-sell">Jual {rupiah(item.price)}</span>
        </>
      )}
    </button>
  );
}

type ShelfProps = {
  items: CatalogItem[];
  lowOnly?: boolean;
  keepId?: string | null;
  addLink?: boolean;
  gaugeKey?: boolean;
  hideEmpty?: boolean;
  openId?: string | null;
  renderItem: (item: CatalogItem) => React.ReactNode;
  renderPanel?: (item: CatalogItem) => React.ReactNode;
};

const useColumns = () => {
  const list = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(1);
  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const measure = () => {
      const row = node.querySelector<HTMLElement>('.rak-row');
      if (!row) return;
      const count = getComputedStyle(row).gridTemplateColumns.split(' ').filter(Boolean).length;
      setCols(Math.max(1, count));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(node);
    return () => watch.disconnect();
  }, []);
  return [list, cols] as const;
};

export function Shelf({ items, lowOnly = false, keepId = null, addLink = false, gaugeKey = false, hideEmpty = false, openId = null, renderItem, renderPanel }: ShelfProps) {
  const [list, cols] = useColumns();
  return (
    <div className="rak-list" ref={list}>
      {racks.map((category, index) => {
        const all = items.filter((item) => item.category === category);
        const shown = lowOnly ? all.filter((item) => item.stock <= item.min || item.id === keepId) : all;
        if ((lowOnly || hideEmpty) && shown.length === 0) return null;
        const openAt = openId ? shown.findIndex((item) => item.id === openId) : -1;
        const panelAfter = openAt < 0 ? -1 : Math.min(shown.length - 1, Math.floor(openAt / cols) * cols + cols - 1);
        const open = openAt < 0 ? null : shown[openAt];
        return (
          <section className="rak" key={category} aria-label={`Rak ${index + 1}, ${category}`}>
            <div className="rak-head">
              <h3 className="rak-name">
                <span className="rak-no">Rak {index + 1}</span>
                <span className="rak-cat">{category}</span>
              </h3>
              {addLink ? (
                <Link href={`/items?rak=${index + 1}`} className="rak-add" aria-label={`Tambah barang ke Rak ${index + 1}`}>
                  <PlusIcon size={16} />
                  <span>
                    Tambah<span className="rak-add-more"> barang</span>
                  </span>
                </Link>
              ) : null}
            </div>
            {gaugeKey && index === 0 ? (
              <p className="rak-key">
                <span className="rak-key-tick" aria-hidden="true" />
                garis = batas kulakan
              </p>
            ) : null}
            <div className="rak-strip">
              {shown.length === 0 ? (
                <p className="rak-empty">Rak kosong. Isi dari Katalog.</p>
              ) : (
                <div className="rak-row">
                  {shown.map((item, at) => (
                    <Fragment key={item.id}>
                      {renderItem(item)}
                      {at === panelAfter && open && renderPanel ? renderPanel(open) : null}
                    </Fragment>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
