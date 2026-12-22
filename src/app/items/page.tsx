'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { dotted, racks, rupiah, stockState } from '@/lib/receipt';

type FormState = {
  name: string;
  price: string;
  stock: string;
  min: string;
  unit: string;
  category: string;
};

const emptyForm: FormState = { name: '', price: '', stock: '', min: '5', unit: '', category: racks[0] };

const digits = (value: string) => value.replace(/[^\d]/g, '');

const maxPrice = 100_000_000;
const maxStock = 99_999;

type Errors = Partial<Record<keyof FormState, string>>;

const validate = (form: FormState): Errors => {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = 'Nama barang wajib diisi.';
  const price = Number(form.price);
  if (!form.price) errors.price = 'Harga wajib diisi.';
  else if (price <= 0) errors.price = 'Harga harus lebih dari nol.';
  else if (price > maxPrice) errors.price = 'Harga terlalu besar, maksimal Rp\u00a0100.000.000.';
  if (form.stock === '') errors.stock = 'Isi sisa stok';
  else if (Number(form.stock) > maxStock) errors.stock = 'Terlalu banyak, maksimal 99.999.';
  if (form.min === '') errors.min = 'Isi batas merah';
  else if (Number(form.min) > maxStock) errors.min = 'Terlalu besar, maksimal 99.999.';
  return errors;
};

export default function ItemsPage() {
  const items = useAppStore((state) => state.items);
  const addItem = useAppStore((state) => state.addItem);
  const removeItem = useAppStore((state) => state.removeItem);
  const updateItem = useAppStore((state) => state.updateItem);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState<'ok' | 'alert'>('ok');
  const nameRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<FormState>) => setForm((current) => ({ ...current, ...patch }));
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const [badChars, setBadChars] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const errors = validate(form);
  const invalid = Object.keys(errors).length > 0;
  const shown = (key: keyof FormState) =>
    badChars[key]
      ? `Hanya angka. Huruf dan minus dibuang${form[key] ? `, terbaca ${dotted(form[key])}` : ''}.`
      : attempted || (touched[key] && form[key] !== '' && form[key] !== emptyForm[key])
        ? errors[key]
        : undefined;
  const touch = (key: keyof FormState) => setTouched((current) => ({ ...current, [key]: true }));
  const leave = (key: keyof FormState) => {
    touch(key);
    setBadChars((current) => ({ ...current, [key]: false }));
  };
  const [editorOpen, setEditorOpen] = useState(false);
  const rowErrors = (keys: (keyof FormState)[]) => {
    const list = keys.map((key) => shown(key)).filter(Boolean) as string[];
    return list.length ? (
      <ul className="row-errors" role="alert">
        {keys.map((key) =>
          shown(key) ? (
            <li key={key}>
              <strong>{({ name: 'Nama', price: 'Harga', stock: 'Sisa', min: 'Tipis di', unit: 'Satuan', category: 'Rak' } as const)[key]}:</strong> {shown(key)}
            </li>
          ) : null,
        )}
      </ul>
    ) : null;
  };
  const numeric = (key: 'price' | 'stock' | 'min', raw: string) => {
    const clean = digits(raw);
    setBadChars((current) => ({ ...current, [key]: clean !== raw.replace(/[.\s]/g, '') && raw !== '' }));
    setTouched((current) => ({ ...current, [key]: true }));
    set({ [key]: clean } as Partial<FormState>);
  };
  const reason = invalid
    ? `Belum bisa disimpan: ${Object.keys(errors)
        .map((key) => ({ name: 'nama', price: 'harga', stock: 'sisa stok', min: 'batas merah', unit: 'satuan', category: 'rak' })[key as keyof FormState])
        .join(', ')} perlu diperbaiki.`
    : '';

  const shelf = useMemo(
    () => racks.map((category, index) => ({ category, rack: index + 1, items: items.filter((item) => item.category === category) })),
    [items],
  );

  const openEditor = () => {
    setEditorOpen(true);
    window.requestAnimationFrame(() => {
      nameRef.current?.closest('.editor')?.scrollIntoView({ block: 'nearest' });
      nameRef.current?.focus({ preventScroll: true });
    });
  };

  const startEdit = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;
    setEditingId(id);
    setForm({
      name: target.name,
      price: String(target.price),
      stock: String(target.stock),
      min: String(target.min),
      unit: target.unit,
      category: target.category,
    });
    setTone('ok');
    setMessage(`Mengubah ${target.name}. Simpan kalau sudah benar.`);
    openEditor();
  };

  const startAdd = (category: string) => {
    setEditingId(null);
    setConfirmId(null);
    setAttempted(false);
    setTouched({});
    setForm({ ...emptyForm, category });
    setMessage('');
    openEditor();
  };

  useEffect(() => {
    const rack = Number(new URLSearchParams(window.location.search).get('rak'));
    if (Number.isInteger(rack) && rack >= 1 && rack <= racks.length) startAdd(racks[rack - 1]);
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setConfirmId(null);
    setAttempted(false);
    setForm(emptyForm);
    setTouched({});
    setBadChars({});
    setMessage('');
  };

  const editorRef = useRef<HTMLElement>(null);
  const saveItem = () => {
    if (invalid) {
      setAttempted(true);
      const first = (['name', 'price', 'stock', 'min'] as const).find((key) => errors[key]);
      const names = { name: 'nama-barang', price: 'harga', stock: 'stok', min: 'batas' } as const;
      const field = first ? editorRef.current?.querySelector<HTMLInputElement>(`input[name="${names[first]}"]`) : null;
      if (field) {
        field.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        field.focus({ preventScroll: true });
      }
      return;
    }
    const price = Number(form.price);
    const payload = {
      name: form.name.trim(),
      price,
      category: form.category,
      stock: Number(form.stock || 0),
      min: Number(form.min || 0),
      unit: form.unit.trim() || 'buah',
    };
    if (editingId) {
      updateItem(editingId, payload);
      setMessage(`${payload.name} sudah diperbarui.`);
    } else {
      addItem(payload);
      setMessage(`${payload.name} masuk ke ${form.category}.`);
    }
    setTone('ok');
    setEditingId(null);
    setAttempted(false);
    setForm(emptyForm);
    setTouched({});
    setBadChars({});
  };

  const confirmRemove = (id: string) => {
    const gone = items.find((item) => item.id === id)?.name;
    removeItem(id);
    resetForm();
    if (gone) {
      setTone('ok');
      setMessage(`${gone} sudah dihapus dari katalog.`);
    }
  };


  return (
    <>
    <h1 className="rise">Katalog</h1>
    <div className="split split--catalog">
      <div className="split-main">
        <div className="rak-list">
          {shelf.map((group) => (
            <section className="rak" key={group.category} aria-label={`Rak ${group.rack}, ${group.category}`}>
              <div className="rak-head">
                <h3 className="rak-name">
                  <span className="rak-no">Rak {group.rack}</span>
                  <span>{group.category}</span>
                </h3>
              </div>
              <div className="rows">
                {group.items.map((item) => {
                  const state = stockState(item.stock, item.min);
                  return (
                    <div className="item-row" key={item.id} data-state={state}>
                      <div className="item-main">
                        <p className="item-name">{item.name}</p>
                        <p className="item-meta">
                          <span className="tag">{rupiah(item.price)}</span>
                          <span className="item-stock" data-state={state}>
                            {state === 'out' ? 'Habis' : `Sisa\u00a0${item.stock}\u00a0${item.unit}`}
                          </span>
                        </p>
                      </div>
                      <div className="item-actions">
                        <button type="button" onClick={() => startEdit(item.id)} className="btn btn--sm" aria-label={`Ubah ${item.name}`} aria-pressed={editingId === item.id}>
                          Ubah
                        </button>
                      </div>
                    </div>
                  );
                })}
                <button type="button" className="add-slot" onClick={() => startAdd(group.category)}>
                  Tambah ke Rak {group.rack}
                </button>
              </div>
            </section>
          ))}
        </div>
      </div>

      <aside className="split-side split-side--first" data-open={editorOpen}>
        <button type="button" className="btn btn--primary btn--wide editor-open" aria-expanded={editorOpen} aria-controls="editor" onClick={openEditor}>
          Tambah barang
        </button>
        <section className="editor" id="editor" ref={editorRef} aria-labelledby="editor-title">
          <div className="editor-head">
            <h2 className="editor-title" id="editor-title">
              {editingId ? 'Ubah barang' : 'Tambah barang'}
            </h2>
            <button
              type="button"
              className="btn btn--sm editor-close"
              onClick={() => {
                resetForm();
                setEditorOpen(false);
              }}
            >
              Tutup
            </button>
          </div>

          <label className="field" data-invalid={Boolean(shown('name'))}>
            <span>Nama barang</span>
            <input ref={nameRef} name="nama-barang" autoComplete="off" type="text" value={form.name} onChange={(e) => { set({ name: e.target.value }); touch('name'); }} onBlur={() => leave('name')} placeholder="mis. Roti Tawar Sari" aria-invalid={Boolean(shown('name'))} />
          </label>
          {rowErrors(['name'])}

          <div className="pair pair--price">
            <label className="field" data-invalid={Boolean(shown('price'))}>
              <span>Harga (Rp)</span>
              <input name="harga" inputMode="numeric" autoComplete="off" type="text" value={dotted(form.price)} onChange={(e) => numeric('price', e.target.value)} onBlur={() => leave('price')} placeholder="mis. 14.500" aria-invalid={Boolean(shown('price'))} />
            </label>
            <label className="field">
              <span>Rak</span>
              <select name="rak" value={form.category} onChange={(e) => set({ category: e.target.value })}>
                {racks.map((category, index) => (
                  <option key={category} value={category}>
                    {`Rak ${index + 1}: ${category}`}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {rowErrors(['price'])}

          <div className="pair pair--3">
            <label className="field" data-invalid={Boolean(shown('stock'))}>
              <span>Sisa</span>
              <input name="stok" inputMode="numeric" autoComplete="off" type="text" value={form.stock} onChange={(e) => numeric('stock', e.target.value)} onBlur={() => leave('stock')} placeholder="mis. 12" aria-invalid={Boolean(shown('stock'))} aria-describedby="stok-galat" />
              <span className="field-error field-error--under" id="stok-galat" role="alert">{shown('stock') ?? ''}</span>
            </label>
            <label className="field">
              <span>Satuan</span>
              <input name="satuan" autoComplete="off" type="text" value={form.unit} onChange={(e) => set({ unit: e.target.value })} placeholder="mis. bungkus" />
            </label>
            <label className="field" data-invalid={Boolean(shown('min'))}>
              <span>Tipis di</span>
              <input name="batas" inputMode="numeric" autoComplete="off" type="text" value={form.min} onChange={(e) => numeric('min', e.target.value)} onBlur={() => leave('min')} aria-invalid={Boolean(shown('min'))} aria-describedby="batas-galat" />
              <span className="field-error field-error--under" id="batas-galat" role="alert">{shown('min') ?? ''}</span>
            </label>
          </div>

          <div className="editor-actions">
            <button type="button" onClick={saveItem} aria-disabled={attempted && invalid} className="btn btn--primary btn--wide">
              {editingId ? 'Simpan perubahan' : 'Tambah ke rak'}
            </button>
            <button type="button" onClick={resetForm} className="btn btn--wide">
              {editingId ? 'Batal' : 'Kosongkan'}
            </button>
          </div>
          {attempted && invalid ? <p className="reason">{reason}</p> : null}

          {editingId ? (
            <div className="editor-remove">
              {confirmId === editingId ? (
                <>
                  <p className="editor-remove-ask">Hapus {form.name || 'barang ini'} dari katalog? Riwayat struk tetap ada.</p>
                  <div className="item-actions" role="group" aria-label="Konfirmasi hapus barang">
                    <button type="button" className="btn btn--sm btn--danger-solid" onClick={() => confirmRemove(editingId)}>
                      Ya, hapus
                    </button>
                    <button type="button" className="btn btn--sm" onClick={() => setConfirmId(null)}>
                      Batal
                    </button>
                  </div>
                </>
              ) : (
                <button type="button" className="btn btn--sm btn--danger" onClick={() => setConfirmId(editingId)}>
                  Hapus barang ini
                </button>
              )}
            </div>
          ) : null}

          {message ? (
            <p className="notice" data-tone={tone} role="status">
              {message}
            </p>
          ) : null}
        </section>
      </aside>
    </div>
    </>
  );
}
