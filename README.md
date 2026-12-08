# UMKM Tools

A point-of-sale and bookkeeping dashboard for small Indonesian shops: a fast
cashier, a product catalogue, and a transaction history that exports a receipt
to WhatsApp.

## What it does

- **Kasir** (`/calculator`) — tap catalogue items into a cart, set quantity,
  apply a percentage or fixed discount, then save the transaction and open a
  prefilled WhatsApp receipt.
- **Katalog** (`/items`) — add, edit and remove products or services with a
  price and category.
- **Riwayat** (`/history`) — search saved transactions, inspect the line items,
  and re-send a receipt.
- **Dashboard** (`/`) — today's revenue, transaction count, catalogue size and
  the five most recent sales.

## How to run

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build    # production build; all routes prerender statically
npm start        # serve the production build
```

## Honest status

This is a front-end prototype. Every transaction, product and setting lives in a
Zustand store in the browser, so **a page reload returns the demo seed data**.
There is no backend, no login and no payment integration: "sending" a receipt
opens WhatsApp with a prefilled message and nothing is transmitted by the app
itself. Prices are entered manually and no tax or service charge is calculated.

The receipt export has only been tried against a phone with WhatsApp installed.
Printed receipts and PDF export are not implemented.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand ·
lucide-react
