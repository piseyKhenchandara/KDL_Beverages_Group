<p align="center">
  <img src="assets/phsar-khmer-logo.jpg" alt="Phsar Khmer logo" width="320">
</p>

# Phsar Khmer (ផ្សារខ្មែរ) — Developer Guide

Phsar Khmer is a Khmer grocery and beverages shop. This repository contains two
independent front-end applications that together form the product:

| Folder | App | Stack | Default URL |
|---|---|---|---|
| `phsar_khmer_customer_side/` | Customer storefront (shop, cart, checkout, delivery tracking) | Next.js 16, React 19, Tailwind CSS v4, TypeScript | http://localhost:3000 |
| `phsar_khmer_admin_side/` | Admin panel (orders, products, stock, procurement, payments, staff) | Vite 5, React 18, react-router 6, Tailwind CSS v3, TypeScript | http://localhost:5173 |
| `language/` | Shared Khmer / English flag assets | — | — |
| `assets/` | Brand assets (logo) | — | — |

**The two apps do not talk to each other yet.** Each one is self-contained and uses
mock data stored in the browser. There is no shared database, no API server, and no
authentication backend. Treat the mock data layer as the integration point when a
real backend is added.

---

## 1. Prerequisites

- **Node.js 20.9 or newer** (tested on Node 24) and npm.
- **Python 3** (optional) — only needed for the admin Excel export helper.

No environment files (`.env`) are required. No database is required.

---

## 2. Run the customer side

```bash
cd phsar_khmer_customer_side
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts:

| Command | What it does |
|---|---|
| `npm run build` | Produces a static HTML/CSS/JS export in `out/`. Deploy `out/` to any static host. |
| `npm run start` | Serves the production build locally. |
| `npm run lint` | Runs ESLint. |
| `npm test` | Runs the Vitest test suite once (includes accessibility checks). |
| `npm run placeholders` | Regenerates local SVG placeholder artwork. |

> **Note:** This project uses Next.js 16, whose APIs and conventions differ from
> older versions. Before changing code, read the relevant guide in
> `node_modules/next/dist/docs/`. `AGENTS.md` / `CLAUDE.md` point to the same rule.

See `phsar_khmer_customer_side/README.md` for the detailed structure, domain model,
and design system notes.

---

## 3. Run the admin side

```bash
cd phsar_khmer_admin_side
npm install
npm run dev
```

Open http://localhost:5173.

### Default login accounts

Login is mocked and stored in `localStorage`. Any of these accounts works:

| Email | Password | Role | Access |
|---|---|---|---|
| `super@kdl.com` | `super123` | Super admin | Everything |
| `sales@kdl.com` | `sales123` | Sales admin | Dashboard, orders, customers, payments, stock |
| `stock@kdl.com` | `stock123` | Stock admin | Products, stock count, procurement, supplier payments |

New users added from the Users page get the default password `kdl123`.
This is for demo purposes only — there is no real auth.

### Optional: Excel export backend

`start.bat` (Windows) launches both the Flask helper and the Vite dev server. To run
it manually:

```bash
pip install flask flask-cors openpyxl
python server.py        # http://localhost:5000
```

The Flask server exposes `/api/export-excel` (POST) and `/api/health`. It is only a
convenience tool for generating styled Excel workbooks with charts. The admin UI
runs fine without it.

### Build

```bash
npm run build    # outputs to dist/
npm run preview  # serves dist/ locally
```

`vercel.json` is included for SPA deployment on Vercel.

---

## 4. How each side works (step by step)

### Customer side flow

1. **Home** (`/`) — hero banner, category circles, product carousels, promo panels.
2. **Browse** (`/categories`, `/shop`) — filter and sort products.
3. **Product detail** (`/product/[slug]`) — variants, price, nutrition facts, add to cart.
4. **Cart** (`/cart`) — cart lines stored in `lib/cart-context.tsx` (React state).
5. **Checkout** (`/checkout`, `/checkout/review`) — delivery details and promo codes.
6. **Delivery and tracking** (`/delivery`, `/delivery-progress`, `/order-tracking`) — mock
   order progress screens.
7. **Account** (`/profile`, `/dashboard` with customer/driver tabs, `/driver`) — mock
   user and delivery history.

Data lives in `lib/data/` as plain TypeScript. Strings live in `lib/i18n/` (`km` is the
default language, `en` is supported). Because the site is statically exported, all
routing and state run in the browser.

### Admin side flow

1. **Login** (`LoginPage.tsx`) — checks the mock user list in `AuthContext.tsx`.
2. **Dashboard** (`/`) — order and delivery overview.
3. **Sales:** Orders (`/orders`), Customers (`/customers`), Sales and payments
   (`/sales-payments`), Banners (`/banners`).
4. **Inventory:** Products (`/products`), Stock count (`/stock-count`), Stock dashboard
   (`/stock-dashboard`).
5. **Procurement:** Catalog (`/procurement/catalog`), Purchase orders (`/procurement/orders`),
   Receiving (`/procurement/receiving`), History (`/procurement/history`), Supplier
   payments (`/supplier-payments`).
6. **Management:** Boss dashboard (`/boss`), Users (`/users`), Settings (`/settings`).

State lives in React contexts under `src/context/` (`ProductsContext`,
`ProcurementContext`, `AuthContext`) and persists to `localStorage` under `kdl-*` keys.
`src/lib/api.ts` contains older mock API helpers; most screens read from the contexts
directly. Language is English by default and can be switched to Khmer.

---

## 5. Repository and git notes

- Everything is in **one repository**:
  `https://github.com/piseyKhenchandara/KDL_Beverages_Group`. Clone it once and both
  apps are present. The folder and package names were renamed from the older
  `static-e-commerce/` and `KDL_Beverages_Group_Admin/` names; the admin code was
  previously kept in a separate repository
  (`https://github.com/piseyKhenchandara/KDL_Beverages_Group_Admin`, kept as an
  archive only).
- Do not commit `node_modules/`, build output (`out/`, `dist/`), or generated `.xlsx`
  files.

---

## 6. Troubleshooting

- **Port already in use:** Vite picks the next free port automatically. For Next.js,
  run `npm run dev -- -p 3001`.
- **Customer app source of truth for Next.js APIs:** `node_modules/next/dist/docs/`.
- **Admin data looks stale or wrong:** clear the site's `localStorage` for
  `localhost:5173` and reload.
