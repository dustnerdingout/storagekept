# Storage Kept

A public web app for finding stuff. People create storage spots (bins, totes, shelves, drawers, cabinets, closets), list what's inside, print QR labels, and scan a label to open that spot. Search finds any item across every spot.

## Product direction (decided)

- **No accounts, no logins, no server database.** Each person's data lives on their own device in the browser (IndexedDB).
- Static site. Deploy to Vercel. We never hold user data.
- **Phone is home base.** The app is built for the phone you scan with.
- **Installable PWA** (v1, not v2): home screen icon, works offline. Needed because iPhone Safari can wipe site data after ~7 days without a visit unless the app is installed. Prompt install early and request persistent storage (`navigator.storage.persist()`).
- **Backups are the safety net:** JSON backup and restore, plus a "Last backup: X ago" reminder.
- Moving devices in v1: export backup, import on the other device. Later: one-time "send to another device" QR transfer, still no accounts.

## Scan first adding (decided)

- Adding items **requires scanning the bin's QR label** with the in-app scanner. Scan opens that bin with the add box focused.
- Fallback: "Type the code" (e.g. SK-004) for no camera or a damaged label.
- Editing existing items (qty, notes, move, delete) does **not** require a scan.
- **Blank labels:** print a sheet of unassigned codes (SK-001 to SK-010), stick them on, and scanning an unused code starts "New bin" with that code. Creating a bin in app first, then printing its label, also works.
- Scanning a label with the phone's normal camera opens `/b/<code>` in the browser, same as before.
- In-app scanner needs a JS QR library (iOS has no BarcodeDetector), camera permission, and https.

## Starting point

`prototype/index.html` is a working single file prototype built as a Claude artifact. Use it as the source of truth for **features and copy**. The **visual design is being redone** to look cleaner and more grown up; see the Design section once decided.

Prototype parts to replace:

| Prototype | Replace with |
|---|---|
| `claude.use("db")` / localStorage | IndexedDB (e.g. via `idb` or Dexie) |
| `claude.use("user")` | Nothing. No accounts |
| `claude.use("downloads")` | Normal browser downloads, plus a print stylesheet so labels print straight from the browser |
| `APP_URL` hardcoded artifact link | `VITE_APP_URL` env var; QR codes point to `${APP_URL}/b/<code>` |
| Hash routes `#b-<id>`, `#labels` | Real routes `/b/:code`, `/labels`, `/scan` |

## Stack

- Vite + React + TypeScript
- React Router
- IndexedDB for storage
- `qrcode` npm package for QR generation; a QR scanning library for the in-app scanner
- PWA (service worker + manifest)
- Plain CSS, light and dark
- Deploy: Vercel

## Data model (local)

```
bins   id, code (SK-001, unique), name, type, location, color, notes, created_at, updated_at
items  id, bin_id, name, qty (int >= 1), note, created_at, updated_at
meta   last_backup_at, next_code, ...
```

## Features (v1)

1. Home: stats (spots, items, locations), bins grouped by location
2. Search across bin name, code, location, notes, item names, item notes, with highlighted matches
3. Scan to add: in-app scanner, type-code fallback, unused code starts a new bin
4. Bin page: label preview with QR, edit, delete with undo, fast add item (input stays focused), qty +/−, item edit, move item to another bin
5. Labels page: pick bins or print blank codes, letter sheet of 10 labels at 4x2 in, print via `@media print` and download PNG
6. Export CSV, JSON backup and restore, backup reminder
7. Empty state with "Try it with sample bins"
8. PWA install prompt, offline, persistent storage
9. Mobile first. The bin page is what people see after scanning, so it must load fast and look great on a phone

## v2 ideas (don't build yet)

- Item photos (stored locally)
- Send to another device via one-time QR
- Checkout log: who borrowed what

## Rules

- Never use em dashes or en dashes in any UI copy
- Keep copy short, friendly, plain language
- Escape all user text; never inject it as HTML
- Commit after each working step
