# VIBE // LOOM — Modern Fashion Multi-Vendor Marketplace

Built with **React.js**, **Vite**, **Tailwind CSS**, and **Supabase (PostgreSQL, Auth, Storage & RLS)** with **Razorpay** and **COD** checkout support.

## Live Site

Visit the public site: [VIBE // LOOM](https://prernaingale501-bit.github.io/vibeloom-marketplace/).

This repository is published as a GitHub Pages project site, so it runs under
`/vibeloom-marketplace/`. The account root URL (`https://prernaingale501-bit.github.io/`)
can only serve a separate repository named `prernaingale501-bit.github.io`.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Browser caching

Production builds register a service worker that keeps the app shell and versioned static assets available for repeat visits and offline reloads. Public product, category, and latest-arrival API responses are cached in the browser for 2, 10, and 5 minutes respectively, with a one-day offline fallback. Cache entries are capped and cleared after successful API changes. Authenticated account, cart, address, and order responses are never stored in the public cache.

## Role portals

The customer storefront is the base URL. Vendor and admin portals are opened directly at `/vendor` and `/admin`; those routes require a matching API-authenticated role. GitHub Pages uses the included `404.html` route fallback for these paths.

## Supabase RLS
See `supabase/schema.sql` for sample tables and Row Level Security policies enforcing that only approved vendors can publish products.
