'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { racks, rupiah, stockState, type CatalogItem } from '@/lib/receipt';

type CrateProps = {
  item: CatalogItem;
  left?: number;
  selected?: boolean;
  onPick: (item: CatalogItem) => void;
  hint: string;
};

export function Crate({ item, left = item.stock, selected = false, onPick, hint }: CrateProps) {
  const state = stockState(left, item.min);
  return (
    <button
      type="button"
      className="crate"
      data-state={state}
      data-selected={selected}
      disabled={state === 'out' && hint === 'tambah ke struk'}
      onClick={() => onPick(item)}
      aria-label={`${item.name}, sisa ${left} ${item.unit}, ${rupiah(item.price)}, ${hint}`}
    >
      {state !== 'ok' ? <span className="crate-flag">{state === 'out' ? 'Habis' : 'Tipis'}</span> : null}
      <span className="crate-name">{item.name.replace(/ (\S{1,3})$/, ' $1')}</span>
      <span className="crate-count">
        <span className="crate-sisa">Sisa</span>
        <span className="crate-num">{left}</span>
        <span className="crate-unit">{item.unit}</span>
      </span>
      <span className="tag">{rupiah(item.price)}</span>
    </button>
  );
}

type ShelfProps = {
  items: CatalogItem[];
  lowOnly?: boolean;
  emptySlot?: boolean;
  renderItem: (item: CatalogItem) => React.ReactNode;
};

function Strip({ children }: { children: React.ReactNode }) {
  const ruler = useRef<HTMLDivElement>(null);
  const sync = (el: HTMLDivElement) => {
    const max = el.scrollWidth - el.clientWidth;
    ruler.current?.style.setProperty('--at', String(max > 0 ? el.scrollLeft / max : 0));
  };
  return (
    <div className="rak-strip">
      <div className="rak-row" onScroll={(event) => sync(event.currentTarget)}>
        {children}
      </div>
      <div className="rak-ruler" ref={ruler} aria-hidden="true" />
    </div>
  );
}

export function Shelf({ items, lowOnly = false, emptySlot = false, renderItem }: ShelfProps) {
  return (
    <div className="rak-list">
      {racks.map((category, index) => {
        const all = items.filter((item) => item.category === category);
        const shown = lowOnly ? all.filter((item) => item.stock <= item.min) : all;
        if (lowOnly && shown.length === 0) return null;
        const low = all.filter((item) => item.stock <= item.min).length;
        return (
          <section className="rak" key={category} aria-label={`Rak ${index + 1}, ${category}`}>
            <div className="rak-head">
              <h3 className="rak-name">
                <span className="rak-no">Rak {index + 1}</span>
                <span className="rak-cat">{category}</span>
              </h3>
              <span className="rak-count" data-low={low > 0}>
                {all.length}&nbsp;jenis{low > 0 ? `, ${low}\u00a0tipis` : ''}
              </span>
            </div>
            {shown.length === 0 ? <p className="rak-empty">Rak kosong. Isi dari Katalog.</p> : <Strip>
                {shown.map(renderItem)}
                {emptySlot && !lowOnly ? (
                  <Link href="/items" className="crate crate--empty">
                    <span className="crate-name">Slot kosong</span>
                    <span className="crate-sisa">Tambah barang di Katalog</span>
                  </Link>
                ) : null}
              </Strip>}
          </section>
        );
      })}
    </div>
  );
}
