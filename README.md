# Friend Expense Tracker

A web-only app for tracking who-owes-whom among friends. Built solo with Next.js, TypeScript, Tailwind, Supabase, and Drizzle.

See `SPEC-v1.0.md` for the full functional spec.

## Local setup

You need [Node.js 20+](https://nodejs.org) installed.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

## Scripts

- `npm run dev` — start the local dev server (auto-reloads on file save).
- `npm run build` — produce a production build.
- `npm run start` — run the production build locally.
- `npm run lint` — run ESLint.
- `npm run typecheck` — run TypeScript without building.

## Environment variables

Copy `.env.local.example` to `.env.local` and fill in values. Real secrets never get committed (`.env.local` is gitignored).

## Project layout

```
app/                # Next.js App Router — pages and layouts
  layout.tsx        # Root layout (wraps every page)
  page.tsx          # Home page (URL: /)
  globals.css       # Global styles + Tailwind directives
components/         # Reusable UI components (to be added)
public/             # Static assets (images, favicons)
SPEC-v1.0.md        # Functional specification
```
