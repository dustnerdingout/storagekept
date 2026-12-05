# Storage Kept

A web app for finding stuff. People create storage spots (bins, totes, shelves, drawers, cabinets, closets), list what's inside, print QR labels, and scan a label with their phone camera to open that spot's inventory. Search finds any item across every spot.

## Starting point

`prototype/index.html` is a working single file prototype built as a Claude artifact. Treat it as the source of truth for features, copy, and look. Port it; don't redesign it.

Things in the prototype that only work inside Claude and must be replaced:

| Prototype | Replace with |
|---|---|
| `claude.use("db")` per user collection | Supabase Postgres tables + Row Level Security |
| `claude.use("user")` | Supabase Auth (email magic link + Google) |
| `claude.use("downloads")` | Normal browser downloads, plus a print stylesheet so labels print straight from the browser |
| `APP_URL` hardcoded artifact link | `VITE_APP_URL` env var; QR codes point to `${APP_URL}/b/<id>` |
| Hash routes `#b-<id>`, `#labels` | Real routes `/b/:id`, `/labels` |
| localStorage fallback | Remove |

## Stack

- Vite + React + TypeScript
- React Router
- Supabase (auth, Postgres, storage for item photos later)
- `qrcode` npm package for QR generation
- Plain CSS, keep the prototype's tokens (kraft tan, safety yellow, ink black, Big Shoulders Display + Work Sans), light and dark
- Deploy: Vercel or Cloudflare Pages

## Data model

```
spaces       id, owner_id, name, created_at              (a household or workspace, for sharing later)
space_members space_id, user_id, role (owner|editor|viewer)
bins         id, space_id, code (SK-001, unique per space), name, type, location, color, notes, created_at, updated_at
items        id, bin_id, name, qty (int >= 1), note, created_at, updated_at
```

RLS: a user can read and write rows only in spaces they belong to. Viewers read only.

Create one space automatically for each new user on first sign in.

## Features (v1, match the prototype)

1. Sign in, sign out
2. Home: stats (spots, items, locations), bins grouped by location as kraft tag cards
3. Search across bin name, code, location, notes, item names, item notes, with highlighted matches
4. Bin page: label preview with QR, edit, delete with undo, fast add item (input stays focused), qty +/−, item edit, move item to another bin
5. Labels page: pick bins, letter sheet of 10 labels at 4x2 in, print via `@media print` and download PNG
6. Export CSV, JSON backup and restore
7. Empty state with "Try it with sample bins"
8. Mobile first. The bin page is what people see after scanning, so it must load fast and look great on a phone

## v2 ideas (don't build yet)

- Item photos (Supabase Storage)
- In app QR scanner
- Share a space with family by email
- Checkout log: who borrowed what
- PWA install

## Rules

- Never use em dashes or en dashes in any UI copy
- Keep copy short, friendly, plain language
- Escape all user text; never inject it as HTML
- Commit after each working step
