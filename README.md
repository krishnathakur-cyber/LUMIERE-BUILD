# Lumière

A gift-recommendation storefront with an AI-powered Gift Finder, plus a full admin panel for managing products, orders, and activity.

## Run locally

**Prerequisites:** Node.js 18+

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```
   cp .env.example .env
   ```
   - `GEMINI_API_KEY` — get one at https://aistudio.google.com/apikey. Without it, the Gift Finder returns sample recommendations instead of AI-generated ones (everything else still works).
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — your admin login. Used to create the admin account the first time the server starts. Change the password before deploying anywhere real.
   - `SESSION_SECRET` — any long random string.
3. Start the app:
   ```
   npm run dev
   ```
4. Open http://localhost:3000 for the storefront, or http://localhost:3000/admin for the admin panel.

## What's included

**Storefront** (`/`)
- Discover — browse the product catalog
- Gift Finder — a short quiz that returns AI-generated gift suggestions
- My Box — cart, wishlist, and checkout

**Admin panel** (`/admin`)
- Dashboard — orders, revenue, and a gift-finder conversion funnel
- Products — add, edit, delete catalog items
- Orders — view and update order status
- Activity — a live log of every customer action (wishlist, box, gift-finder runs, checkouts), filterable and exportable as CSV
- AI Prompts — edit the system prompt that drives the Gift Finder, with a test button to preview changes before saving

## Data storage

Data is stored in `data/db.json`, a flat JSON file — no database setup required. This is fine for a single small deployment; if you outgrow it, swap `server/db.ts` for a real database (the rest of the app talks to it through that one module, so nothing else needs to change).

## Deploying

```
npm run build
npm start
```

This builds the frontend with Vite and bundles the server with esbuild into `dist/server.cjs`. Set `NODE_ENV=production` and your `.env` values on whatever host you deploy to.
