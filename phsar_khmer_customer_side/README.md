# Phsar Khmer (ផ្សារខ្មែរ) — Static Storefront

A UI-only e-commerce storefront for **Phsar Khmer (ផ្សារខ្មែរ)**, a Khmer-language
grocery & beverages shop. The app is a **static export** — it ships as plain
HTML/CSS/JS with no server, no API routes, and no data fetching. All product
data is mocked in-repo.

> **Note:** This is a Next.js project, but `AGENTS.md` warns that this version
> has breaking changes versus what you may know from training data. Before
> writing any code, read the relevant guide in
> `node_modules/next/dist/docs/` first.

---

## Stack

| Tool | Version | Notes |
|---|---|---|
| Next.js | 16.2.12 | Static export (`output: "export"`), no server runtime |
| React | 19.2.4 | App Router |
| Tailwind CSS | v4 | via `@tailwindcss/postcss` |
| TypeScript | ^5 | strict |
| Vitest | ^4 | unit + a11y tests (`axe-core`) |
| Font | Kantumruy Pro | Khmer + Latin subsets |

See `package.json` for the full dependency list.

---

## Getting started

```bash
npm install        # install dependencies
npm run dev        # start the dev server at http://localhost:3000
npm run build      # produce a static export in ./out
npm run start      # serve the production build
npm run lint       # run eslint
npm test           # run the vitest suite once
npm run test:watch # vitest in watch mode
npm run placeholders # regenerate local SVG placeholder artwork
```

The build emits a static bundle to `out/` — deploy it to any static host
(Vercel, Netlify, S3, Nginx, etc.).

---

## Project structure

```
app/                      # Next.js App Router pages
  page.tsx                # home — hero, category circles, carousels, promo panels
  shop/                   # product listing with filters & sorting
  product/[slug]/         # product detail page
  cart/                   # shopping cart
  checkout/               # checkout flow
  styleguide/             # visual styleguide
  layout.tsx              # root layout (Kantumruy Pro font, AppShell)
  globals.css             # global Tailwind styles
  not-found.tsx           # 404

components/               # UI components, grouped by domain
  home/                   # HeroBanner, CategoryCircles, ProductCarousel, PromoPanel, ...
  layout/                 # AppShell, SiteFooter, ...
  product/                # product card & detail components
  shop/                   # filters, sort, grid
  cart/                   # cart line items, summary
  checkout/               # checkout steps
  ui/                     # shared primitives (buttons, inputs, overlays, ...)

lib/                      # domain logic & mock data (no server calls)
  data/                   # categories.ts, products.ts, banners.ts
  i18n/km.ts              # Khmer strings
  types.ts                # domain types (Product, Category, CartLine, ...)
  cart-context.tsx        # React cart context provider
  promo-codes.ts          # promo code validation
  checkout.ts             # checkout logic
  shop-filters.ts         # filter/sort helpers
  category-tone.ts        # accent color tokens per category
  format.ts               # price & number formatting
  use-overlay.ts          # overlay/modal hook
  use-snap-index.ts       # scroll-snap helper

scripts/                  # Node scripts
  generate-placeholders.mjs  # SVG placeholder artwork
  shoot.mjs                  # screenshot helper
  smoke.mjs                  # smoke test
  preview-placeholders.mjs  # preview generated placeholders

tests/                     # Vitest test suites (mirrors app structure)
  a11y/  cart/  checkout/  home/  layout/  product/  shop/  ui/
  catalogue.test.ts  format.test.ts

public/                    # static assets, SVG placeholders
```

---

## Domain model

Defined in `lib/types.ts`:

- **Category** — `vegetables | fruits | meat | dairy | drinks | grocery`,
  each with a Khmer name, icon, and accent tone
- **Product** — id, slug, Khmer name, price (cents), optional discount,
  rating, stock, variants, nutrition facts, multiple images
- **ProductVariant** — selectable unit/size (e.g. 500g vs 1kg) with its own price
- **Banner** — promo banner with tone (`orange | blue`) and CTA
- **CartLine** — productId + variantId + quantity
- **SortKey** — `popular | priceAsc | priceDesc | newest | rating`

All data lives in `lib/data/` as plain TypeScript — no database, no fetches.

---

## Internationalization

Khmer is the primary language. All user-facing strings live in
`lib/i18n/km.ts`, imported as `km` and accessed like `km.sections.bestSeller`,
`km.brand.name`, etc. The root `<html lang="km">` and the Kantumruy Pro font
are configured in `app/layout.tsx`.

---

## Design system & theming

### Current direction: full red retheme

The storefront is being **rethemed from green to red** across every surface.
This is a deliberate brand-level decision — Phsar Khmer's identity is
red, and the entire UI should reflect that. The retheme touches **everything**:
primary colors, hover states, active states, focus rings, accents, badges,
price color, category tones, promo panels, and decorative fills.

### What "all red" means

1. **Every interactive element is red on hover** — buttons, links, chips,
   nav items, icon buttons, cards, list rows. No hover state may fall back to
   gray, green, or any non-red tone. If it can be hovered, its hover is red.
2. **Primary actions use red** — the primary button, CTA surfaces, active
   nav indicator, selected chips, and the cart/checkout affordances are all
   in the red family.
3. **Red is the brand color** — `--color-brand` and its variants are red,
   not green. The green palette (`#3bb77e`, `#1e7d4d`, `#def9ec` mint, etc.)
   is being replaced by a red ramp.
4. **Accents inherit from red** — price color, sale badges, focus rings,
   and promo tints all derive from the red family unless a separate semantic
   signal (e.g. a warning vs. a sale) genuinely requires a different hue.
5. **Hover is never an afterthought** — "the hover should be red too" is the
   rule. Every `hover:` variant, every `active:` state, every `focus-visible`
   ring that currently uses green or gray must move to a red token.

### Token map (green → red migration)

The design tokens live in `app/globals.css` under `@theme`. The migration
replaces the green ramp:

| Current token | Current value | New direction |
|---|---|---|
| `--color-brand` | `#3bb77e` (green) | red (vibrant, brand-primary) |
| `--color-brand-dark` | `#1e7d4d` | deeper red (white text on top) |
| `--color-brand-deep` | `#16603b` | darkest red (hover/active) |
| `--color-mint` | `#def9ec` | lightest red tint (fills, badges) |
| `--color-mint-deep` | `#c4efd9` | light red (secondary fills) |

All of these must maintain WCAG AA contrast: 4.5:1 for text, 3:1 for UI
boundaries and focus rings. The a11y contrast test in
`tests/a11y/contrast.test.ts` reads these token values directly, so any new
red must pass that check.

### Files that need updating for the retheme

- `app/globals.css` — the `@theme` token block is the single source of truth.
  Change the green values to red here and most of the UI follows.
- `components/ui/Button.tsx` — every variant's `hover:` class (primary,
  outline, ghost, dark, white, icon button tones).
- `components/ui/Chip.tsx`, `Badge.tsx`, `PriceTag.tsx` — accent colors.
- `lib/category-tone.ts` — category background tints.
- `components/layout/` — nav indicators, header, footer accents.
- `components/home/` — hero banner, promo panels, category circles.
- Any component with a hardcoded `hover:bg-*`, `hover:text-*`,
  `hover:border-*`, `focus-visible:*`, or `accent-*` class.

### Rule of thumb

> If you can point at a pixel and ask "what color is that?", the answer
> should be some shade of red, or a neutral (white / ink / surface). If the
> answer is green or gray where it should be interactive, it's not done yet.

---

## Notes for contributors

- **Static-only.** Do not add server actions, route handlers, API routes, or
  anything that requires a runtime — `output: "export"` will reject it at build
  time.
- **No image optimizer.** `next.config.ts` disables it; all artwork is
  hand-authored local SVG.
- **Read the Next.js docs in `node_modules/next/dist/docs/`** before writing
  Next.js code — this version has breaking changes.
- **Run `npm test` and `npm run lint`** before considering work done.
- **All-red retheme is in progress.** New code should use the red tokens, not
  the old green ones. If you touch a component with a hover state, the hover
  must be red.

---

## Status

Frontend storefront only. No backend, auth, users, or admin side yet — role
planning for the admin panel is pending. An all-green → all-red retheme is
underway across the whole UI.
