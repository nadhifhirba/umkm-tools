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
      {state !== 'ok' ? <span className="crate-flag">{state === 'out' ? 'Habis' : 'Hampir habis'}</span> : null}
      <span className="crate-name">{item.name}</span>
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
  renderItem: (item: CatalogItem) => React.ReactNode;
};

export function Shelf({ items, lowOnly = false, renderItem }: ShelfProps) {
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
                Rak {index + 1}
                <span>{category}</span>
              </h3>
              <span className="rak-count" data-low={low > 0}>
                {all.length} jenis{low > 0 ? `, ${low} hampir habis` : ''}
              </span>
            </div>
            <div className="rak-row">
              {shown.length === 0 ? <span className="rak-empty">Rak kosong. Isi dari Katalog.</span> : shown.map(renderItem)}
            </div>
          </section>
        );
      })}
    </div>
  );
}

