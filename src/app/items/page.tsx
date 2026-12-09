'use client';

import { useMemo, useRef, useState } from 'react';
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

  const shelf = useMemo(
    () => racks.map((category, index) => ({ category, rack: index + 1, items: items.filter((item) => item.category === category) })),
    [items],
  );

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
    nameRef.current?.focus();
  };

  const startAdd = (category: string) => {
    setEditingId(null);
    setForm({ ...emptyForm, category });
    setMessage('');
    nameRef.current?.focus();
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage('');
  };

  const saveItem = () => {
    if (!form.name.trim()) {
      setTone('alert');
      setMessage('Nama barang wajib diisi.');
      return;
    }
    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) {
      setTone('alert');
      setMessage('Harga harus lebih dari nol.');
      return;
    }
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
    setForm(emptyForm);
  };

  const confirmRemove = (id: string) => {
    removeItem(id);
    setConfirmId(null);
    if (editingId === id) resetForm();
  };

  const set = (patch: Partial<FormState>) => setForm((current) => ({ ...current, ...patch }));

  return (
    <div className="split split--catalog">
      <div className="split-main">
        <h1 className="rise">Katalog</h1>
        <div className="rak-list">
          {shelf.map((group) => (
            <section className="rak" key={group.category} aria-label={`Rak ${group.rack}, ${group.category}`}>
              <div className="rak-head">
                <h3 className="rak-name">
                  Rak {group.rack}
                  <span>{group.category}</span>
                </h3>
                <span className="rak-count">{group.items.length} jenis</span>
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
                            {state === 'out' ? 'Habis' : `Sisa ${item.stock} ${item.unit}`}
                          </span>
                        </p>
                      </div>
                      {confirmId === item.id ? (
                        <div className="item-actions" role="group" aria-label={`Hapus ${item.name}?`}>
                          <button type="button" className="btn btn--sm btn--danger-solid" onClick={() => confirmRemove(item.id)}>
                            Ya, hapus
                          </button>
                          <button type="button" className="btn btn--sm" onClick={() => setConfirmId(null)}>
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="item-actions">
                          <button type="button" onClick={() => startEdit(item.id)} className="btn btn--sm" aria-label={`Ubah ${item.name}`}>
                            Ubah
                          </button>
                          <button type="button" onClick={() => setConfirmId(item.id)} className="btn btn--sm btn--danger" aria-label={`Hapus ${item.name}`}>
                            Hapus
                          </button>
                        </div>
                      )}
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

      <aside className="split-side">
        <section className="editor" aria-labelledby="editor-title">
          <h2 className="editor-title" id="editor-title">
            {editingId ? 'Ubah barang' : 'Tambah barang'}
          </h2>

          <label className="field">
            <span>Nama barang</span>
            <input ref={nameRef} name="nama-barang" autoComplete="off" type="text" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Roti Tawar Sari" />
          </label>

          <div className="pair pair--price">
            <label className="field">
              <span>Harga (Rp)</span>
              <input name="harga" inputMode="numeric" autoComplete="off" type="text" value={dotted(form.price)} onChange={(e) => set({ price: digits(e.target.value) })} placeholder="14.500" />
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

          <div className="pair pair--3">
            <label className="field">
              <span>Stok</span>
              <input name="stok" inputMode="numeric" autoComplete="off" type="text" value={form.stock} onChange={(e) => set({ stock: digits(e.target.value) })} placeholder="12" />
            </label>
            <label className="field">
              <span>Satuan</span>
              <input name="satuan" autoComplete="off" type="text" value={form.unit} onChange={(e) => set({ unit: e.target.value })} placeholder="bungkus" />
            </label>
            <label className="field">
              <span>Merah di</span>
              <input name="batas" inputMode="numeric" autoComplete="off" type="text" value={form.min} onChange={(e) => set({ min: digits(e.target.value) })} />
            </label>
          </div>

          <div className="editor-actions">
            <button type="button" onClick={saveItem} className="btn btn--primary btn--wide">
              {editingId ? 'Simpan perubahan' : 'Tambah ke rak'}
            </button>
            <button type="button" onClick={resetForm} className="btn btn--wide">
              {editingId ? 'Batal' : 'Kosongkan'}
            </button>
          </div>

          {message ? (
            <p className="notice" data-tone={tone} role="status">
              {message}
            </p>
          ) : null}
        </section>
      </aside>
    </div>
  );
}
