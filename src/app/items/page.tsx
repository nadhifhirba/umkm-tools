'use client';

import { useMemo, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { rupiah } from '@/lib/receipt';

const categories = ['Makanan', 'Minuman', 'Jasa', 'Lainnya'] as const;

type FormState = {
  name: string;
  price: string;
  category: (typeof categories)[number];
};

const emptyForm: FormState = {
  name: '',
  price: '',
  category: 'Makanan',
};

export default function ItemsPage() {
  const items = useAppStore((state) => state.items);
  const addItem = useAppStore((state) => state.addItem);
  const removeItem = useAppStore((state) => state.removeItem);
  const updateItem = useAppStore((state) => state.updateItem);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState<'ok' | 'alert'>('ok');

  const shelf = useMemo(
    () =>
      categories.map((category, index) => ({
        category,
        rack: index + 1,
        items: items.filter((item) => item.category === category),
      })),
    [items],
  );

  const startEdit = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;

    setEditingId(id);
    setForm({
      name: target.name,
      price: String(target.price),
      category: target.category as FormState['category'],
    });
    setTone('ok');
    setMessage(`Mengubah ${target.name}. Simpan kalau sudah benar.`);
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

    if (editingId) {
      updateItem(editingId, {
        name: form.name.trim(),
        price,
        category: form.category,
      });
      setTone('ok');
      setMessage(`${form.name.trim()} sudah diperbarui.`);
    } else {
      addItem({
        name: form.name.trim(),
        price,
        category: form.category,
      });
      setTone('ok');
      setMessage(`${form.name.trim()} masuk ke ${form.category}.`);
    }

    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div>
      <div className="page-head">
        <h1>Rak barang</h1>
        <p className="lede">Satu rak untuk satu kategori. Ubah harga di sini tanpa menyentuh struk yang sudah tersimpan.</p>
      </div>

      <div className="catalog">
        <section className="editor" aria-labelledby="editor-title">
          <div className="editor-head">
            <h2 className="editor-title" id="editor-title">
              {editingId ? 'Ubah barang' : 'Tambah barang'}
            </h2>
            <p className="meta">
              {editingId
                ? 'Nama dan harga baru dipakai untuk transaksi berikutnya.'
                : 'Isi nama, harga, lalu pilih rak tempat barang disimpan.'}
            </p>
          </div>

          <label className="field">
            <span>Nama barang</span>
            <input
              name="nama-barang"
              autoComplete="off"
              type="text"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Roti bakar"
            />
          </label>

          <label className="field">
            <span>Harga</span>
            <input
              name="harga"
              inputMode="numeric"
              autoComplete="off"
              type="text"
              value={form.price}
              onChange={(event) =>
                setForm((current) => ({ ...current, price: event.target.value.replace(/[^\d]/g, '') }))
              }
              placeholder="25000"
            />
          </label>

          <label className="field">
            <span>Rak</span>
            <select
              name="rak"
              value={form.category}
              onChange={(event) =>
                setForm((current) => ({ ...current, category: event.target.value as FormState['category'] }))
              }
            >
              {categories.map((category) => (
                <option key={ category } value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <div className="editor-actions">
            <button type="button" onClick={saveItem} className="btn btn--primary btn--wide">
              {editingId ? 'Simpan perubahan' : 'Tambah ke rak'}
            </button>
            <button type="button" onClick={resetForm} className="btn btn--wide">
              {editingId ? 'Batalkan ubahan' : 'Kosongkan isian'}
            </button>
          </div>

          {message ? (
            <p className="notice" data-tone={tone} role="status">
              {message}
            </p>
          ) : (
            <p className="hint">Harga memakai rupiah, tulis angkanya saja.</p>
          )}
        </section>

        <section aria-labelledby="daftar-rak-title">
          <h2 className="sr-only" id="daftar-rak-title">
            Isi rak
          </h2>
          <div className="rak-list">
            {shelf.map((group) => {
              const empty = group.items.length === 0;
              return (
                <div className="rak" key={ group.category }>
                  <div className="rak-head">
                    <h3 className="rak-name">
                      Rak {group.rack} · {group.category}
                    </h3>
                    <span className="rak-count" data-empty={empty}>
                      {empty ? 'Rak kosong' : `${group.items.length} barang`}
                    </span>
                  </div>
                  <div className="rak-row rak-row--stack" data-empty={empty}>
                    {empty ? (
                      <span className="rak-empty">Belum ada barang di rak ini.</span>
                    ) : (
                      group.items.map((item) => (
                        <div className="item-row" key={ item.id }>
                          <div>
                            <p className="item-name">{item.name}</p>
                            <span className="tag">{rupiah(item.price)}</span>
                          </div>
                          <div className="item-actions">
                            <button
                              type="button"
                              onClick={() => startEdit(item.id)}
                              className="btn btn--sm"
                              aria-label={`Ubah ${item.name}`}
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="btn btn--sm btn--danger"
                              aria-label={`Hapus ${item.name}`}
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
