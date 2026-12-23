import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CatalogItem, Transaction } from './receipt';
import { makeId, shopDay, shopMinutes } from './receipt';

const memoryStorage = (() => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
})();

type AddTransactionInput = Omit<Transaction, 'id' | 'date'> & {
  id?: string;
  date?: string;
};

type UpdateItemInput = Partial<Omit<CatalogItem, 'id'>>;

type StoreState = {
  transactions: Transaction[];
  items: CatalogItem[];
  seeded: boolean;
  addTransaction: (transaction: AddTransactionInput) => void;
  removeTransaction: (id: string) => void;
  addItem: (item: Omit<CatalogItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateItem: (id: string, updates: UpdateItemInput) => void;
  setStock: (id: string, stock: number) => void;
  seedDemoSales: () => void;
};

type Row = [string, number, string, number, number, string];

const rows: Row[] = [
  ['Beras Ramos 5 kg', 72500, 'Sembako', 11, 4, 'karung'],
  ['Minyak Goreng 1 L', 18500, 'Sembako', 23, 8, 'botol'],
  ['Gula Pasir 1 kg', 17500, 'Sembako', 17, 6, 'kg'],
  ['Telur Ayam 1 kg', 28000, 'Sembako', 3, 5, 'pak'],
  ['Kopi Kapal Api 165 g', 16500, 'Minuman', 31, 8, 'bungkus'],
  ['Teh Celup Sariwangi', 7500, 'Minuman', 27, 8, 'kotak'],
  ['Air Mineral 600 ml', 3500, 'Minuman', 38, 12, 'botol'],
  ['Susu Kental Manis', 12000, 'Minuman', 4, 6, 'kaleng'],
  ['Mie Instan Goreng', 3200, 'Mie & Bumbu', 53, 15, 'bungkus'],
  ['Kecap Manis 275 ml', 14000, 'Mie & Bumbu', 19, 5, 'botol'],
  ['Garam Dapur 250 g', 3000, 'Mie & Bumbu', 22, 6, 'bungkus'],
  ['Saus Sambal 275 ml', 12500, 'Mie & Bumbu', 0, 5, 'botol'],
  ['Sabun Cuci Piring', 11500, 'Rumah Tangga', 16, 5, 'bungkus'],
  ['Deterjen 800 g', 24500, 'Rumah Tangga', 8, 4, 'bungkus'],
  ['Tisu Gulung', 9500, 'Rumah Tangga', 13, 4, 'gulung'],
  ['Korek Api', 2000, 'Rumah Tangga', 37, 10, 'buah'],
];

const demoItems: CatalogItem[] = rows.map(([name, price, category, stock, min, unit], index) => ({
  id: `item-demo-${index + 1}`,
  name,
  price,
  category,
  stock,
  min,
  unit,
}));

const demoSales: Array<{ customer: string; note: string; minutesAgo: number; lines: Array<[string, number]> }> = [
  { customer: 'Bu Rina', note: '', minutesAgo: 22, lines: [['Mie Instan Goreng', 4], ['Telur Ayam 1 kg', 1]] },
  { customer: 'Pak Dedi', note: 'Titip di warung', minutesAgo: 71, lines: [['Beras Ramos 5 kg', 1], ['Minyak Goreng 1 L', 1]] },
  { customer: '', note: '', minutesAgo: 118, lines: [['Air Mineral 600 ml', 3], ['Kopi Kapal Api 165 g', 1]] },
  { customer: 'Mbak Sari', note: 'Diantar jam 4', minutesAgo: 190, lines: [['Susu Kental Manis', 2], ['Gula Pasir 1 kg', 2]] },
];

const minutesSinceMidnight = () => Math.max(30, shopMinutes());

const demoAgo = (index: number) => {
  const sale = demoSales[index];
  const room = minutesSinceMidnight() - 5;
  return Math.min(sale.minutesAgo, Math.round((sale.minutesAgo / 190) * room));
};

const buildDemoSales = (): Transaction[] => {
  const now = Date.now();
  return demoSales.map((sale, index) => {
    const lines = sale.lines.map(([name, qty]) => {
      const item = demoItems.find((entry) => entry.name === name)!;
      return { name, qty, price: item.price };
    });
    return {
      id: `tx-demo-${index + 1}`,
      items: lines,
      total: lines.reduce((sum, line) => sum + line.price * line.qty, 0),
      date: new Date(now - demoAgo(index) * 60_000).toISOString(),
      note: sale.note,
      customerName: sale.customer,
    };
  });
};

const safeStorage = createJSONStorage(() => (typeof window !== 'undefined' ? localStorage : memoryStorage));

export const useAppStore = create<StoreState>()(
  persist(
    (set) => ({
      transactions: [],
      items: demoItems,
      seeded: false,
      addTransaction: (transaction) =>
        set((state) => {
          const sold = new Map(transaction.items.map((line) => [line.name, line.qty]));
          return {
            items: state.items.map((item) =>
              sold.has(item.name) ? { ...item, stock: Math.max(0, item.stock - (sold.get(item.name) ?? 0)) } : item,
            ),
            transactions: [
              {
                id: transaction.id ?? makeId('tx'),
                items: transaction.items,
                total: transaction.total,
                date: transaction.date ?? new Date().toISOString(),
                note: transaction.note,
                customerName: transaction.customerName,
              },
              ...state.transactions,
            ],
          };
        }),
      removeTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((transaction) => transaction.id !== id),
        })),
      addItem: (item) =>
        set((state) => ({
          items: [{ id: makeId('item'), ...item }, ...state.items],
        })),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((item) => (item.id === id ? { ...item, ...updates } : item)),
        })),
      setStock: (id, stock) =>
        set((state) => ({
          items: state.items.map((item) => (item.id === id ? { ...item, stock: Math.max(0, stock) } : item)),
        })),
      seedDemoSales: () =>
        set((state) => {
          if (!state.seeded && state.transactions.length === 0) return { seeded: true, transactions: buildDemoSales() };
          const today = shopDay(new Date());
          const stale = state.transactions.some((tx) => /^tx-demo-\d+$/.test(tx.id) && shopDay(tx.date) !== today);
          if (!stale) return { seeded: true };
          const now = Date.now();
          return {
            seeded: true,
            transactions: state.transactions.map((tx) => {
              const index = Number(/^tx-demo-(\d+)$/.exec(tx.id)?.[1]) - 1;
              return index >= 0 && index < demoSales.length
                ? { ...tx, date: new Date(now - demoAgo(index) * 60_000).toISOString() }
                : tx;
            }),
          };
        }),
    }),
    {
      name: 'umkm-simple-tools',
      version: 4,
      storage: safeStorage,
      skipHydration: true,
      partialize: (state) => ({ items: state.items, transactions: state.transactions, seeded: state.seeded }),
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as Partial<StoreState>;
        if (version < 3) return { items: demoItems, transactions: old.transactions ?? [], seeded: true } as StoreState;
        if (version < 4 && old.items) {
          return { ...old, items: old.items.map((item) => (item.name === 'Telur Ayam 1 kg' && item.unit === 'kg' ? { ...item, unit: 'pak' } : item)) } as StoreState;
        }
        return old as StoreState;
      },
    },
  ),
);
