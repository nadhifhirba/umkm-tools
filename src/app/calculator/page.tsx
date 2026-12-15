'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Crate, Shelf } from '@/components/Shelf';
import { ChevronIcon, MinusIcon, PlusIcon, SearchIcon, TrashIcon } from '@/components/Icons';
import { Mark, Wordmark } from '@/components/logo';
import { useAppStore } from '@/lib/store';
import {
  buildWhatsappMessage,
  calculateTotals,
  compactRupiah,
  makeId,
  formatDateTime,
  rupiah,
  type CartItem,
  type CatalogItem,
  type DiscountType,
  type Transaction,
} from '@/lib/receipt';

const digitsOnly = (value: string) => value.replace(/[^\d]/g, '');

export default function CalculatorPage() {
  const items = useAppStore((state) => state.items);
  const addTransaction = useAppStore((state) => state.addTransaction);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [discountValue, setDiscountValue] = useState('0');
  const [saved, setSaved] = useState<Transaction | null>(null);
  const [stamp, setStamp] = useState('');
  const [query, setQuery] = useState('');
  const [undo, setUndo] = useState<{ line: CartItem; index: number } | null>(null);
  const [saveInView, setSaveInView] = useState(false);
  const [paid, setPaid] = useState('');
  const saveRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target = saveRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setSaveInView(entry.isIntersecting), { threshold: 0.6 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 6000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  useEffect(() => {
    setStamp(formatDateTime(new Date()));
  }, []);

  const discountNum = Number(discountValue || 0);
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.qty, 0);
  const discountError =
    discountType === 'percent' && discountNum > 100
      ? `Diskon persen paling besar 100. Angka ${discountNum} belum dipakai, struk tersimpan tanpa diskon.`
      : discountType === 'fixed' && discountNum > subtotal && subtotal > 0
        ? `Diskon ${rupiah(discountNum)} melebihi subtotal ${rupiah(subtotal)}. Belum dipakai, struk tersimpan tanpa diskon.`
        : '';

  const calculation = useMemo(
    () => calculateTotals(cart, discountType, discountError ? 0 : discountNum),
    [cart, discountType, discountNum, discountError],
  );

  const [discountBad, setDiscountBad] = useState(false);
  const paidNum = Number(paid || 0);
  const change = paidNum - calculation.total;
  const short = cart.length > 0 && paid !== '' && change < 0;
  const blocked =
    cart.length === 0
      ? 'Ketuk barang di rak untuk mulai mengisi struk.'
      : short
        ? `Uang masih kurang ${rupiah(-change)}. Struk bisa disimpan setelah uangnya cukup.`
        : '';
  const notes = Array.from(
    new Set([
      Math.ceil(calculation.total / 5000) * 5000,
      Math.ceil(calculation.total / 10000) * 10000,
      Math.ceil(calculation.total / 50000) * 50000,
      Math.ceil(calculation.total / 100000) * 100000,
    ]),
  )
    .filter((n) => n > calculation.total)
    .slice(0, 3);
  const totalQty = cart.reduce((sum, line) => sum + line.qty, 0);
  const inCart = (name: string) => cart.find((line) => line.name === name)?.qty ?? 0;
  const stockOf = (name: string) => items.find((item) => item.name === name)?.stock ?? 0;
  const needle = query.trim().toLowerCase();
  const found = needle ? items.filter((item) => item.name.toLowerCase().includes(needle)) : items;

  const addToCart = (item: CatalogItem) => {
    if (inCart(item.name) >= item.stock) return;
    setSaved(null);
    setCart((current) => {
      const found = current.find((line) => line.name === item.name);
      if (found) return current.map((line) => (line.name === item.name ? { ...line, qty: line.qty + 1 } : line));
      return [...current, { name: item.name, price: item.price, qty: 1 }];
    });
  };

  const changeQty = (name: string, delta: number) => {
    setCart((current) =>
      current.map((line) =>
        line.name === name ? { ...line, qty: Math.min(stockOf(name), Math.max(1, line.qty + delta)) } : line,
      ),
    );
  };

  const removeFromCart = (name: string) => {
    const index = cart.findIndex((line) => line.name === name);
    if (index < 0) return;
    setUndo({ line: cart[index], index });
    setCart((current) => current.filter((line) => line.name !== name));
  };

  const restoreLine = () => {
    if (!undo) return;
    const { line, index } = undo;
    setSaved(null);
    setCart((current) => {
      const existing = current.find((entry) => entry.name === line.name);
      if (existing) {
        return current.map((entry) =>
          entry.name === line.name ? { ...entry, qty: Math.min(stockOf(line.name), entry.qty + line.qty) } : entry,
        );
      }
      const next = [...current];
      next.splice(Math.min(index, next.length), 0, { ...line, qty: Math.min(stockOf(line.name), line.qty) });
      return next;
    });
    setUndo(null);
  };

  const save = () => {
    if (blocked) return;
    const transaction: Transaction = {
      id: makeId('tx'),
      items: cart,
      total: calculation.total,
      date: new Date().toISOString(),
      note,
      customerName,
    };
    addTransaction(transaction);
    setUndo(null);
    setSaved(transaction);
    setCart([]);
    setCustomerName('');
    setNote('');
    setDiscountValue('0');
    setDiscountType('percent');
    setPaid('');
  };

  const sendWhatsapp = () => {
    if (!saved) return;
    const url = `https://wa.me/?text=${encodeURIComponent(buildWhatsappMessage(saved))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="split split--till">
      <div className="split-main">
        <h1 className="sr-only">Kasir</h1>
        <label className="search till-search">
          <SearchIcon size={18} />
          <span className="sr-only">Cari barang</span>
          <input
            type="search"
            name="cari-barang"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari barang, misalnya kopi"
          />
          {query ? (
            <button type="button" className="search-clear" onClick={() => setQuery('')}>
              Hapus
            </button>
          ) : null}
        </label>
        {needle && found.length === 0 ? (
          <p className="empty">
            <strong>Tidak ada barang bernama &ldquo;{query.trim()}&rdquo;.</strong>
            Cek ejaan, atau tambahkan barangnya di Katalog.
          </p>
        ) : null}
        <Shelf
          items={found}
          hideEmpty={Boolean(needle)}
          renderItem={(item) => (
            <Crate
              key={item.id}
              item={item}
              left={item.stock}
              selected={inCart(item.name) > 0}
              mode="sell"
              inReceipt={inCart(item.name)}
              full={inCart(item.name) > 0 && inCart(item.name) >= item.stock}
              onPick={addToCart}
            />
          )}
        />
      </div>

      <aside className="split-side" aria-labelledby="struk-title">
        <div className="slip" id="struk" data-empty={cart.length === 0}>
          <p className="slip-logo">
            <Mark className="slip-logo-mark" />
            <Wordmark className="slip-logo-word" title="Rak" />
          </p>
          <div className="slip-head">
            <h2 id="struk-title" className="slip-brand">
              Struk baru
            </h2>
            <span className="slip-date">{stamp || '\u00a0'}</span>
          </div>

          {saved ? (
            <div className="saved" role="status">
              <span className="saved-stamp" aria-hidden="true">Lunas</span>
              <p>
                <strong>Struk tersimpan.</strong> {saved.items.reduce((n, line) => n + line.qty, 0)} barang, {rupiah(saved.total)}. Stok rak sudah dikurangi.
              </p>
              <button type="button" className="btn btn--sm" onClick={sendWhatsapp}>
                Kirim lewat WhatsApp
              </button>
            </div>
          ) : null}

          {cart.length === 0 ? (
            <p className="empty-line">Ketuk barang di rak untuk mengisi struk.</p>
          ) : (
            <ul className="slip-lines">
              {cart.map((line) => (
                <li className="slip-line" key={line.name}>
                  <div className="slip-what">
                    <p className="slip-name">{line.name}</p>
                    <p className="slip-unit">{compactRupiah(line.price)} per barang</p>
                  </div>
                  <p className="slip-line-total">{rupiah(line.price * line.qty)}</p>
                  <div className="slip-controls">
                    <div className="stepper">
                      <button type="button" onClick={() => changeQty(line.name, -1)} disabled={line.qty === 1} aria-label={`Kurangi jumlah ${line.name}`}>
                        <MinusIcon size={16} />
                      </button>
                      <span className="stepper-qty" aria-live="polite">
                        {line.qty}
                      </span>
                      <button type="button" onClick={() => changeQty(line.name, 1)} disabled={line.qty >= stockOf(line.name)} aria-label={`Tambah jumlah ${line.name}`}>
                        <PlusIcon size={16} />
                      </button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(line.name)} aria-label={`Hapus ${line.name} dari struk`} className="icon-btn">
                      <TrashIcon size={16} />
                    </button>
                  </div>
                  {line.qty >= stockOf(line.name) ? (
                    <p className="slip-max">Stok di rak tinggal {stockOf(line.name)}, semuanya sudah di struk.</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}

          <details className="extras">
            <summary>
              <span>Pelanggan, catatan, diskon</span>
              <ChevronIcon size={18} className="extras-chevron" />
            </summary>
            <div className="extras-body">
              <label className="field">
                <span>Nama pelanggan</span>
                <input name="nama-pelanggan" autoComplete="name" type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Bu Rina" />
              </label>
              <label className="field">
                <span>Catatan</span>
                <input name="catatan" autoComplete="off" type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Diantar sore" />
              </label>
              <div className="pair">
                <label className="field">
                  <span>Diskon</span>
                  <input name="diskon" inputMode="numeric" autoComplete="off" type="text" value={discountValue} onChange={(e) => { setDiscountBad(e.target.value !== digitsOnly(e.target.value)); setDiscountValue(digitsOnly(e.target.value)); }} aria-invalid={Boolean(discountError || discountBad)} />
                </label>
                <label className="field">
                  <span>Jenis diskon</span>
                  <select name="jenis-diskon" value={discountType} onChange={(e) => setDiscountType(e.target.value as DiscountType)}>
                    <option value="percent">Persen</option>
                    <option value="fixed">Rupiah</option>
                  </select>
                </label>
              </div>
              {discountBad || discountError ? (
                <p className="field-error field-error--row" role="alert">
                  {discountError || 'Hanya angka, tanpa minus atau huruf.'}
                </p>
              ) : null}
            </div>
          </details>

          <dl className="slip-sums">
            <div>
              <dt>Subtotal</dt>
              <dd>{rupiah(calculation.subtotal)}</dd>
            </div>
            {calculation.discountAmount > 0 ? (
              <div>
                <dt>Diskon</dt>
                <dd>&minus;{rupiah(calculation.discountAmount)}</dd>
              </div>
            ) : null}
            <div className="slip-total">
              <dt>Total bayar</dt>
              <dd>{rupiah(calculation.total)}</dd>
            </div>
          </dl>

          {cart.length > 0 ? (
            <div className="cash" role="group" aria-labelledby="cash-title">
              <p className="cash-title" id="cash-title">Uang dari pembeli</p>
              <div className="cash-quick">
                <button type="button" className="btn" aria-pressed={paidNum === calculation.total} onClick={() => setPaid(String(calculation.total))}>
                  Uang pas
                </button>
                {notes.map((n) => (
                  <button key={n} type="button" className="btn" aria-pressed={paidNum === n} onClick={() => setPaid(String(n))}>
                    {compactRupiah(n)}
                  </button>
                ))}
              </div>
              <label className="field cash-field">
                <span>Jumlah lain</span>
                <input name="uang-diterima" inputMode="numeric" autoComplete="off" type="text" value={paid} placeholder="0" onChange={(e) => setPaid(digitsOnly(e.target.value).slice(0, 9))} />
              </label>
              {paid ? (
                <p className="cash-change" data-short={change < 0} aria-live="polite">
                  <span>{change < 0 ? 'Masih kurang' : 'Kembalian'}</span>
                  <strong>{rupiah(Math.abs(change))}</strong>
                </p>
              ) : null}
              {short ? (
                <p id="save-why" className="reason cash-why">
                  Simpan struk bisa ditekan setelah uangnya cukup. Ketuk Uang pas atau ubah jumlahnya.
                </p>
              ) : null}
            </div>
          ) : null}

          <button type="button" ref={saveRef} className="btn btn--primary btn--wide slip-save" onClick={save} disabled={Boolean(blocked)} aria-describedby={short ? 'save-why' : undefined}>
            Simpan struk
          </button>
        </div>
      </aside>

      {undo ? (
        <div className="toast" data-lifted={cart.length > 0 && !saveInView} role="status">
          <span>
            {undo.line.name} dibatalkan.
          </span>
          <button type="button" className="toast-action" onClick={restoreLine}>
            Urungkan
          </button>
        </div>
      ) : null}

      {cart.length > 0 ? (
        <div className="paybar" data-away={saveInView} inert={saveInView}>
          <a className="paybar-info" href="#struk" aria-label={`Lihat struk: ${totalQty} barang, ${rupiah(calculation.total)}`}>
            <span>{short ? 'Uang masih kurang, lihat struk' : discountError ? 'Diskon belum dipakai, lihat struk' : <>{totalQty}&nbsp;barang, lihat struk</>}</span>
            <strong>{rupiah(calculation.total)}</strong>
          </a>
          <button type="button" className="btn btn--primary" onClick={save} disabled={Boolean(blocked)} aria-describedby={short ? 'save-why' : undefined}>
            Simpan struk
          </button>
        </div>
      ) : null}
    </div>
  );
}
