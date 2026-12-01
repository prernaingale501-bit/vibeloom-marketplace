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

## Supabase RLS
See `supabase/schema.sql` for sample tables and Row Level Security policies enforcing that only approved vendors can publish products.
