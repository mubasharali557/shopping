# SmartShopping: Frontend

The storefront and admin panel of the SmartShopping clothing store, built with **Next.js 14 (App Router),
React and Tailwind CSS**.

The frontend has no database of its own. Every page loads live data from the backend API in `../Backend`
(Express + MongoDB), so changes made in the admin panel appear on the store as soon as you save.

## How it talks to the backend

- **Pages** (server components) fetch data from `BACKEND_URL` on every request (`src/lib/data.ts`).
- **The browser** calls `/api/*` and `/media/*` on this site; Next.js forwards those requests to the backend
  (`rewrites` in `next.config.mjs`). Admin login cookies therefore stay on the store's own domain, and no CORS setup is needed.

## Local setup

Start the backend first (see `../Backend/README.md`), then:

```bash
cd Frontend
npm install
cp .env.example .env.local     # BACKEND_URL=http://localhost:5000
npm run dev                    # http://localhost:3000
```

- Storefront: http://localhost:3000
- Admin login: http://localhost:3000/admin-login

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / production server (port 3000; `PORT=8080 npm start` to change) |
| `npm run lint` / `npm run typecheck` | Code checks |

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `BACKEND_URL` | yes in production | URL of the backend API. Default `http://localhost:5000`. Read at build time **and** at runtime, so set it before `npm run build`. |

## Features

**Storefront:** home page (hero, categories, featured items, promotion banner, new arrivals), shop with search,
sale filter and sorting, category pages, product pages with an image gallery and size/color options, cart, and
cash-on-delivery checkout. All prices are in Pakistani Rupees (`Rs. 2,500`); a flat delivery charge is added to every order.

**Admin panel (`/admin`):** dashboard (revenue, orders, 14-day chart, best sellers), products (images, prices, sizes,
colors, availability), categories, orders (search, filters, status, history), new-order alerts (bell, sound, pop-up),
WhatsApp alerts, site content editor, newsletter subscribers, and account settings.

## Deployment (Vercel)

1. Deploy the backend first (see `../Backend/README.md`) and note its public URL.
2. Import the repository into Vercel and set **Root Directory** to `Frontend` (framework: Next.js).
3. In **Settings → Environment Variables**, add `BACKEND_URL` = the backend's URL (e.g. `https://api.your-store.com`).
4. Deploy. Any Node host also works: `npm ci && npm run build && npm start`.

Admin cookies are marked `Secure` in production, so serve the site over HTTPS.

## Project structure

```
src/
  app/(store)/          storefront pages (home, shop, category, product, cart, checkout)
  app/admin/            admin panel pages
  app/admin-login/      admin sign-in
  components/store|admin/  UI components
  lib/api.ts            server-side requests to the backend
  lib/data.ts           data loaders used by the pages
  lib/format.ts         money, dates and labels
  store/cartStore.ts    shopping cart (saved in the browser)
  middleware.ts         sends signed-out visitors from /admin to the login page
public/                 static files (logo)
```
