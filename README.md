# Rak

A cashier and bookkeeping app for small Indonesian shops, built around the one
thing every warung already understands: the shelf. Products sit in crates on
numbered racks, prices hang off them as paper tags, and a day's takings are the
sum of the receipts you saved.

![Rak: green stock crates on shelves, low stock in red](public/readme/hero.png)

## What it does

- **Beranda** (`/`) — today's revenue, transaction count, catalogue size, the
  wall of racks, and the last five receipts.
- **Kasir** (`/calculator`) — tap crates from a rack into the cart, adjust
  quantity, apply a percentage or fixed discount, save the transaction, and open
  a prefilled WhatsApp receipt.
- **Katalog** (`/items`) — add, edit and remove products or services; each one
  belongs to a rack (Sembako, Minuman, Mie & Bumbu, Rumah Tangga).
- **Riwayat** (`/history`) — search saved receipts by customer name, inspect the
  line items, re-send or delete one.

## The shelf

Forest green crates with the stock count stencilled in white, steel shelf planks,
white price tags, and alert red used only for low or empty stock, all on light
grey. No gradients beyond flat crate bands, no blur, no drop shadows.

- Display type: **Barlow Condensed 800** for crate counts, headings and prices.
- Body type: **Barlow 400/500/600** for copy and forms.

## How to run

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build    # production build; all four routes prerender statically
npm start        # serve the production build
```

## Honest status

This is a front-end prototype. Products and transactions live in the browser
(Zustand with `persist`); clearing site data brings back the demo seed. There is
no backend, no login and no payment integration. "Sending" a receipt opens
WhatsApp with a prefilled message — the app itself transmits nothing. Prices are
entered by hand and no tax or service charge is calculated. Printed receipts and
PDF export are not implemented.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand
