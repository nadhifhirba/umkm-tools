'use client';

import { useEffect, useMemo, useState } from 'react';
import { MinusIcon, PlusIcon, TrashIcon } from '@/components/Icons';
import { useAppStore } from '@/lib/store';
import {
  buildWhatsappMessage,
  calculateTotals,
  compactRupiah,
  makeId,
  rupiah,
  type CartItem,
  type DiscountType,
} from '@/lib/receipt';

const racks = ['Makanan', 'Minuman', 'Jasa', 'Lainnya'];

const formatNumberInput = (value: string) => value.replace(/[^\d]/g, '');

export default function CalculatorPage() {
  const items = useAppStore((state) => state.items);
  const addTransaction = useAppStore((state) => state.addTransaction);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [discountValue, setDiscountValue] = useState('0');
  const [calculationVisible, setCalculationVisible] = useState(false);
  const [status, setStatus] = useState('');
  const [tone, setTone] = useState<'ok' | 'alert'>('ok');
  const [stamp, setStamp] = useState('');

  useEffect(() => {
    setStamp(
      new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date()),
    );
  }, []);

  const calculation = useMemo(
    () => calculateTotals(cart, discountType, Number(discountValue || 0)),
    [cart, discountType, discountValue],
  );

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  const addToCart = (name: string, price: number) => {
    setCalculationVisible(false);
    setStatus('');
    setCart((current) => {
      const found = current.find((item) => item.name === name);
      if (found) {
        return current.map((item) => (item.name === name ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...current, { name, price, qty: 1 }];
    });
  };

  const changeQty = (name: string, delta: number) => {
    setCalculationVisible(false);
    setCart((current) =>
      current.map((item) => (item.name === name ? { ...item, qty: Math.max(1, item.qty + delta) } : item)),
    );
  };

  const removeFromCart = (name: string) => {
    setCalculationVisible(false);
    setCart((current) => current.filter((item) => item.name !== name));
  };

  const handleCalculate = () => {
    setCalculationVisible(true);
    setTone('ok');
    setStatus('Total dihitung dari keranjang dan diskon yang aktif.');
  };

  const handleSaveAndWhatsapp = () => {
    if (cart.length === 0) {
      setTone('alert');
      setStatus('Keranjang masih kosong. Tambahkan barang dari rak dulu.');
      return;
    }

    const finalCalculation = calculateTotals(cart, discountType, Number(discountValue || 0));
    const transaction = {
      id: makeId('tx'),
      items: cart,
      total: finalCalculation.total,
      date: new Date().toISOString(),
      note,
      customerName,
    };

    addTransaction(transaction);

    const message = buildWhatsappMessage(transaction);
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

    if (typeof window !== 'undefined') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }

    setCart([]);
    setCustomerName('');
    setNote('');
    setDiscountValue('0');
    setDiscountType('percent');
    setCalculationVisible(false);
    setTone('ok');
    setStatus('Struk tersimpan di perangkat ini, WhatsApp terbuka dengan pesan siap kirim.');
  };

  return (
    <div>
      <div className="page-head">
        <h1>Meja kasir</h1>
        <p className="lede">Ketuk barang dari rak, jumlahnya ditulis di struk sampai pembeli selesai.</p>
      </div>

      <div className="kasir">
        <section aria-labelledby="rak-kasir-title">
          <div className="section-head">
            <h2 id="rak-kasir-title">Rak barang</h2>
            <span className="rak-count">
              {totalQty === 0 ? 'Struk kosong' : `${totalQty} barang di struk`}
            </span>
          </div>

          <div className="rak-list">
            {racks.map((category, index) => {
              const group = items.filter((item) => item.category === category);
              const empty = group.length === 0;
              return (
                <div className="rak" key={ category }>
                  <div className="rak-head">
                    <h3 className="rak-name">
                      Rak {index + 1} · {category}
                    </h3>
                    <span className="rak-count" data-empty={empty}>
                      {empty ? 'Rak kosong' : `${group.length} barang`}
                    </span>
                  </div>
                  <div className="rak-row" data-empty={empty}>
                    {group.map((item) => (
                      <button
                        key={ item.id }
                        type="button"
                        onClick={() => addToCart(item.name, item.price)}
                        className="crate crate-button"
                        aria-label={`${item.name}, ${rupiah(item.price)}, tambah ke struk`}
                      >
                        <span className="crate-name">{item.name}</span>
                        <span className="tag">{rupiah(item.price)}</span>
                      </button>
                    ))}
                    {empty ? (
                      <span className="rak-empty">Belum ada barang, isi rak dari katalog.</span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="desk-sticky" aria-labelledby="struk-title">
          <div className="desk">
            <h2 id="struk-title" className="sr-only">
              Struk transaksi
            </h2>
            <div className="slip" id="struk">
              <div className="slip-head">
                <span className="slip-brand">Struk baru</span>
                <span className="slip-date">{stamp || 'Baru dibuka'}</span>
              </div>

              {cart.length === 0 ? (
                <div className="empty empty-flush">
                  <strong>Struk masih kosong</strong>
                  <p>Ketuk barang di rak untuk mulai menghitung.</p>
                </div>
              ) : (
                <ul className="slip-lines">
                  {cart.map((item) => (
                    <li className="slip-line" key={ item.name }>
                      <div>
                        <p className="slip-name">{item.name}</p>
                        <p className="slip-unit">{compactRupiah(item.price)} per barang</p>
                      </div>
                      <p className="slip-line-total">{rupiah(item.price * item.qty)}</p>
                      <div className="slip-controls">
                        <div className="stepper">
                          <button
                            type="button"
                            onClick={() => changeQty(item.name, -1)}
                            disabled={item.qty === 1}
                            aria-label={`Kurangi jumlah ${item.name}`}
                          >
                            <MinusIcon size={16} />
                          </button>
                          <span className="stepper-qty" aria-live="polite">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeQty(item.name, 1)}
                            aria-label={`Tambah jumlah ${item.name}`}
                          >
                            <PlusIcon size={16} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.name)}
                          aria-label={`Hapus ${item.name} dari struk`}
                          className="btn btn--quiet btn--sm"
                        >
                          <TrashIcon size={15} />
                          Hapus
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="slip-total">
                <span>Subtotal</span>
                <span>{rupiah(calculation.subtotal)}</span>
              </div>
            </div>

            <div className="desk-fields">
              <div className="desk-pair">
                <label className="field">
                  <span>Nama pelanggan</span>
                  <input
                    name="nama-pelanggan"
                    autoComplete="name"
                    type="text"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Budi"
                  />
                </label>
                <label className="field">
                  <span>Catatan</span>
                  <input
                    name="catatan"
                    autoComplete="off"
                    type="text"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Tanpa es"
                  />
                </label>
              </div>

              <div className="desk-pair">
                <label className="field">
                  <span>Diskon</span>
                  <input
                    name="diskon"
                    inputMode="numeric"
                    autoComplete="off"
                    type="text"
                    value={discountValue}
                    onChange={(event) => setDiscountValue(formatNumberInput(event.target.value))}
                  />
                </label>
                <label className="field">
                  <span>Jenis diskon</span>
                  <select
                    name="jenis-diskon"
                    value={discountType}
                    onChange={(event) => setDiscountType(event.target.value as DiscountType)}
                  >
                    <option value="percent">Persen</option>
                    <option value="fixed">Rupiah</option>
                  </select>
                </label>
              </div>

              <div className="desk-actions">
                <button type="button" onClick={handleCalculate} className="btn btn--wide">
                  Hitung total
                </button>
                <button className="btn btn--primary btn--wide" type="button" onClick={handleSaveAndWhatsapp}>
                  Simpan &amp; kirim WA
                </button>
              </div>

              {calculationVisible ? (
                <div className="pair-total">
                  <div className="pair-row">
                    <span>Subtotal</span>
                    <span>{rupiah(calculation.subtotal)}</span>
                  </div>
                  <div className="pair-row">
                    <span>Diskon aktif</span>
                    <span>- {rupiah(calculation.discountAmount)}</span>
                  </div>
                  <div className="pair-row">
                    <span>Total bayar</span>
                    <span>{rupiah(calculation.total)}</span>
                  </div>
                </div>
              ) : null}

              {status ? (
                <p className="notice" data-tone={tone} role="status">
                  {status}
                </p>
              ) : null}

              <p className="hint">
                Struk tersimpan di perangkat ini. WhatsApp terbuka dengan pesan yang sudah ditulis.
              </p>
            </div>
          </div>
        </aside>

        {cart.length > 0 ? (
          <a className="kasir-jump" href="#struk">
            <span>
              {totalQty} barang · {cart.length} jenis
            </span>
            <span className="kasir-jump-total">{rupiah(calculation.total)}</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}
