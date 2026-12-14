'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Mark, Wordmark } from '@/components/logo';
import { SearchIcon, TrashIcon } from '@/components/Icons';
import { useAppStore } from '@/lib/store';
import { buildWhatsappMessage, formatDateTime, isSameDay, rupiah } from '@/lib/receipt';

export default function HistoryPage() {
  const transactions = useAppStore((state) => state.transactions);
  const removeTransaction = useAppStore((state) => state.removeTransaction);

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(transactions[0]?.id ?? null);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const motion = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth') as ScrollBehavior;
  const stacked = () => !matchMedia('(min-width: 62rem)').matches;

  const openDetail = (id: string) => {
    setSelectedId(id);
    setConfirming(false);
    setMessage('');
    if (!stacked()) return;
    window.requestAnimationFrame(() => {
      const target = detailRef.current;
      if (!target) return;
      target.scrollIntoView({ block: 'start', behavior: motion() });
      target.querySelector<HTMLElement>('#detail-title')?.focus({ preventScroll: true });
    });
  };

  const backToList = () => {
    const current = listRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    current?.scrollIntoView({ block: 'center', behavior: motion() });
    current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!selectedId && transactions[0]?.id) {
      setSelectedId(transactions[0].id);
    }
  }, [selectedId, transactions]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return transactions;
    return transactions.filter((transaction) => transaction.customerName.toLowerCase().includes(term));
  }, [search, transactions]);

  const todayTx = transactions.filter((tx) => isSameDay(tx.date));
  const sold = new Map<string, number>();
  todayTx.forEach((tx) => tx.items.forEach((line) => sold.set(line.name, (sold.get(line.name) ?? 0) + line.qty)));
  const topSold = [...sold.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const todayQty = todayTx.reduce((n, tx) => n + tx.items.reduce((m, line) => m + line.qty, 0), 0);

  const selected = filtered.find((transaction) => transaction.id === selectedId) ?? filtered[0] ?? null;

  const exportTransaction = () => {
    if (!selected) return;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(buildWhatsappMessage(selected))}`;
    if (typeof window !== 'undefined') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
    setMessage('Struk dibuka di WhatsApp, pesannya siap dikirim.');
  };

  const removeSelected = () => {
    if (!selected) return;
    removeTransaction(selected.id);
    setSelectedId(null);
    setConfirming(false);
    setMessage('');
  };

  return (
    <div>
      <h1 className="rise page-title">Riwayat</h1>

      <div className="split split--book">
        <div className="split-main">
          <h2 className="sr-only">Daftar struk</h2>
          <section className="recap" aria-labelledby="rekap-title">
            <h2 id="rekap-title" className="recap-title">Rekap hari ini</h2>
            <dl className="recap-figures">
              <div>
                <dt>Struk</dt>
                <dd>{todayTx.length}</dd>
              </div>
              <div>
                <dt>Barang</dt>
                <dd>{todayQty}</dd>
              </div>
              <div>
                <dt>Uang masuk</dt>
                <dd>{rupiah(todayTx.reduce((sum, tx) => sum + tx.total, 0))}</dd>
              </div>
            </dl>
            {topSold.length > 0 ? (
              <>
                <h3 className="recap-sub">Paling laku</h3>
                <ol className="recap-list">
                  {topSold.map(([name, qty]) => (
                    <li key={name}>
                      <span>{name}</span>
                      <span>{qty}&nbsp;terjual</span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="empty-line">Belum ada struk hari ini.</p>
            )}
          </section>

          <label className="search">
            <SearchIcon size={18} />
            <span className="sr-only">Cari struk berdasarkan nama pelanggan</span>
            <input
              name="cari-pelanggan"
              type="search"
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama pelanggan, mis. Bu Rina"
            />
          </label>

          <div className="slip-list" ref={listRef}>
            {filtered.length === 0 ? (
              <div className="empty">
                <strong>Tidak ada struk yang cocok</strong>
                <p>Coba nama lain, atau simpan struk baru dari Kasir.</p>
              </div>
            ) : (
              filtered.map((transaction) => (
                <button
                  key={ transaction.id }
                  type="button"
                  onClick={() => openDetail(transaction.id)}
                  aria-pressed={selected?.id === transaction.id}
                  className="slip-item"
                >
                  <div className="slip-item-top">
                    <span className="slip-item-name">{transaction.customerName || 'Pelanggan umum'}</span>
                    <span className="slip-item-total">{rupiah(transaction.total)}</span>
                  </div>
                  <div className="slip-item-meta">
                    <span>{formatDateTime(transaction.date)}</span>
                    <span>
                      {transaction.items.reduce((n, line) => n + line.qty, 0)}&nbsp;barang
                      {transaction.note ? `, ${transaction.note}` : ''}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

        </div>

        <div className="split-side">
          {selected ? (
            <div className="detail" ref={detailRef}>
              <article className="desk slip" aria-labelledby="detail-title">
                <p className="slip-logo">
                  <Mark className="slip-logo-mark" />
                  <Wordmark className="slip-logo-word" title="Rak" />
                </p>
                <div className="slip-head">
                  <h2 className="slip-brand" id="detail-title" tabIndex={-1}>
                    {selected.customerName || 'Pelanggan umum'}
                  </h2>
                  <span className="slip-date">{formatDateTime(selected.date)}</span>
                </div>

                <ul className="slip-lines">
                  {selected.items.map((item) => (
                    <li className="slip-line" key={ item.name }>
                      <div>
                        <p className="slip-name">{item.name}</p>
                        <p className="slip-unit">
                          {item.qty} × {rupiah(item.price)}
                        </p>
                      </div>
                      <p className="slip-line-total">{rupiah(item.qty * item.price)}</p>
                    </li>
                  ))}
                </ul>

                <div className="pair-total">
                  <div className="pair-row">
                    <span>Jumlah barang</span>
                    <span>{selected.items.reduce((n, line) => n + line.qty, 0)}</span>
                  </div>
                  <div className="pair-row">
                    <span>Catatan</span>
                    <span>{selected.note || 'Tidak ada'}</span>
                  </div>
                </div>

                <div className="slip-total">
                  <span>Total</span>
                  <span>{rupiah(selected.total)}</span>
                </div>
              </article>

              <div className="detail-actions">
                <button type="button" className="btn detail-back" onClick={backToList}>
                  Ke daftar struk
                </button>
                <button className="btn btn--primary" type="button" onClick={exportTransaction}>
                  Kirim ulang lewat WhatsApp
                </button>
                {confirming ? (
                  <>
                    <button type="button" onClick={removeSelected} className="btn btn--danger-solid">
                      Ya, hapus struk
                    </button>
                    <button type="button" onClick={() => setConfirming(false)} className="btn">
                      Batal
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirming(true)} className="btn btn--danger">
                    <TrashIcon size={16} />
                    Hapus struk
                  </button>
                )}
              </div>

              {message ? (
                <p className="notice" role="status">
                  {message}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="empty empty--brand">
              <Mark className="empty-mark" />
              <strong>Belum ada struk dipilih</strong>
              <p>Struk yang dipilih muncul di sini, lengkap dengan barang dan totalnya.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
