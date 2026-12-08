# UMKM Tools

A cashier and bookkeeping app for small Indonesian shops, built around the one
thing every warung already understands: the shelf. Products sit in crates on
numbered racks, prices hang off them as paper tags, and a day's takings are the
sum of the receipts you saved.

![UMKM Tools dashboard: racks of products with price tags](public/readme/hero.png)

## What it does

- **Beranda** (`/`) — today's revenue, transaction count, catalogue size, the
  wall of racks, and the last five receipts.
- **Kasir** (`/calculator`) — tap crates from a rack into the cart, adjust
  quantity, apply a percentage or fixed discount, save the transaction, and open
  a prefilled WhatsApp receipt.
- **Katalog** (`/items`) — add, edit and remove products or services; each one
  belongs to a rack (Makanan, Minuman, Jasa, Lainnya).
- **Riwayat** (`/history`) — search saved receipts by customer name, inspect the
  line items, re-send or delete one.

## The shelf

Kraft board for the page, white paper for the receipt and the price tags, ink
for type and shelf edges, and exactly one red used only when a rack is empty or a
step is blocked. No gradients, no blur, no drop shadows, no rounded cards: depth
comes from a thick ink edge under each shelf and from paper sitting on board.

- Display type: **Barlow Condensed 700** — shelf labels, numbers, headings.
- Body type: **IBM Plex Sans 400/600** — copy, forms, receipts.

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
