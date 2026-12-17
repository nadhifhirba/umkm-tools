export type CatalogItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  min: number;
  unit: string;
};

const packs: Record<string, number[]> = {
  karung: [1, 2, 5],
  kg: [1, 5, 10],
  botol: [6, 12, 24],
  kaleng: [6, 12, 24],
  kotak: [3, 6, 12],
  bungkus: [5, 10, 20],
  gulung: [4, 8, 12],
  buah: [10, 20, 50],
};

export const restockSteps = (item: Pick<CatalogItem, 'unit' | 'min'>) => {
  const base = packs[item.unit.trim().toLowerCase()];
  if (base) return item.min >= 12 ? base.map((n) => n * 2) : base;
  const min = Math.max(1, item.min);
  return [...new Set([Math.max(1, Math.round(min / 2)), min, min * 2])];
};

export const racks = ['Sembako', 'Minuman', 'Mie & Bumbu', 'Rumah Tangga'] as const;

export type StockState = 'ok' | 'low' | 'out';

export const stockState = (left: number, min: number): StockState =>
  left <= 0 ? 'out' : left <= min ? 'low' : 'ok';

export const dotted = (digits: string) =>
  digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : '';

export type CartItem = {
  name: string;
  qty: number;
  price: number;
};

export type Transaction = {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
  note: string;
  customerName: string;
};

export type DiscountType = 'percent' | 'fixed';

export type Calculation = {
  subtotal: number;
  discountAmount: number;
  total: number;
};

export const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.max(0, value));

export const compactRupiah = (value: number) =>
  `Rp ${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.max(0, value))}`;

export const shopZone = 'Asia/Jakarta';

export const formatDateTime = (value: string | Date) =>
  `${new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: shopZone,
  }).format(new Date(value))} WIB`;

export const formatDateOnly = (value: string) =>
  new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeZone: shopZone,
  }).format(new Date(value));

export const formatLongDay = (value: Date = new Date()) =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: shopZone,
  }).format(value);

export const shopDay = (value: string | Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: shopZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));

export const shopMinutes = (value: Date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: shopZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(value);
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return pick('hour') * 60 + pick('minute');
};

export const isSameDay = (left: string, right: Date = new Date()) => shopDay(left) === shopDay(right);

export const calculateTotals = (
  items: CartItem[],
  discountType: DiscountType,
  discountValue: number,
): Calculation => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const safeDiscountValue = Number.isFinite(discountValue) ? Math.max(0, discountValue) : 0;

  let discountAmount = 0;
  if (discountType === 'percent') {
    discountAmount = subtotal * (safeDiscountValue / 100);
  } else {
    discountAmount = safeDiscountValue;
  }

  discountAmount = Math.min(subtotal, Math.max(0, discountAmount));

  return {
    subtotal,
    discountAmount,
    total: Math.max(0, subtotal - discountAmount),
  };
};

export const buildWhatsappMessage = (
  transaction: {
    items: CartItem[];
    total: number;
    customerName?: string;
    note?: string;
  },
  options?: {
    includeHeading?: boolean;
  },
) => {
  const heading = options?.includeHeading ?? true;
  const lines = transaction.items.map((item) => `${item.qty}x ${item.name} — ${compactRupiah(item.price * item.qty)}`);

  const parts: string[] = [];
  if (heading) parts.push('Struk Rak');
  if (transaction.customerName) parts.push(`Pelanggan: ${transaction.customerName}`);
  if (transaction.note) parts.push(`Catatan: ${transaction.note}`);
  if (parts.length) parts.push('');
  parts.push(...lines);
  parts.push('', `Total: ${compactRupiah(transaction.total)}`, '', 'Terima kasih!');

  return parts.join('\n');
};

export const makeId = (prefix = 'id') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
