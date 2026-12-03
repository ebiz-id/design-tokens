# @ospro/design-tokens

Token visual **terpusat** untuk suite `app.ebiz.id` (Module Federation: shell + engine + operator + backoffice). Satu sumber kebenaran tema — ganti warna suite = ubah di sini, bump versi, rebuild konsumen build-time.

## Isi
- `tokens.css` — blok Tailwind v4 `@theme` (brand emerald + neutral suite + semantik + role + radius/shadow).
- `tokens.ts` — nilai sama sebagai objek JS untuk konteks non-CSS (chart/canvas/inline-style).
- `test/contrast.test.mjs` — kontrak kontras token peran (`node --test`, tanpa dependensi).

## Token peran: `-500` · `-weak` · `-ink`
Tiap peran (`success`, `warning`, `danger`, `info`) punya tugas warna yang terpisah:

| Token | Untuk | Contoh utilitas |
|---|---|---|
| `--color-<peran>-500` | sinyal: isian, titik, bilah, garis, ikon besar | `bg-success-500`, `border-danger-500` |
| `--color-<peran>-weak` | tint latar lencana/pita | `bg-success-weak` |
| `--color-<peran>-ink` | **teks** berwarna peran | `text-success-ink`, `text-warning-ink` |

Aturan: teks berwarna peran memakai `-ink`, bukan `-500`. Setiap `-ink` wajib ≥ 4,5:1 (WCAG AA teks biasa) di atas `surface`, `surface-soft`, dan `-weak`-nya sendiri — dijaga `test/contrast.test.mjs`.

| Peran | `-500` sebagai teks (putih · `-weak`) | `-ink` (putih · `-weak`) |
|---|---|---|
| success | 3,30 · **2,96** (efinance-UX-007) | `#137537` 5,79 · 5,20 |
| warning | 3,19 · 2,95 | `#b45309` 5,02 · 4,65 |
| danger | 4,83 · **4,41** | `#b91c1c` 6,47 · 5,91 |
| info | 5,17 · 4,55 | `#1d4ed8` 6,70 · 5,90 |

`text-success-500` dan `text-warning-500` gagal AA di mana pun — jangan dipakai untuk teks. `text-danger-500` lolos di atas putih tapi gagal di atas `danger-weak`; konsumen lama masih memakainya (migrasi ke `text-danger-ink` terpisah). Batas: `--color-bg` (latar halaman, `neutral-100`) di luar kontrak — `warning-ink` hanya 4,35:1 di sana; menaikkannya mengubah NILAI token (lihat "Versi").

Tema gelap (shell `src/theme/themes.css`, `:root[data-theme="…"]`) WAJIB me-override setiap `-ink`: nilai terangnya hijau/oranye tua yang tenggelam di latar gelap.

## Cara konsumsi
**Build-time (install)** — app yang memakai utilitas Tailwind warna (`bg-brand-*`, `bg-surface`, dst):
```jsonc
// package.json — TARBALL tag, bukan `github:`: image build alpine tanpa git
"@ospro/design-tokens": "https://github.com/ebiz-id/design-tokens/archive/refs/tags/v0.2.0.tar.gz"
```
```css
/* index.css */
@import "@ospro/design-tokens/tokens.css";
@import "tailwindcss";
```
→ saat ini: **shell**, **ebase** (`apps/web` engine + `apps/eface-web`), **efinance/web**, **enote/web**, **email/web**.

**Runtime (tanpa install)** — app design-system berbasis CSS var: referensi `var(--color-*, <fallback>)`. Mewarisi `:root` dari stylesheet shell saat embedded; `fallback` menjaga tampilan standalone-dev. → **fulfillment operator & backoffice**.

## Versi
SemVer = pelatuk propagasi. Ubah nilai token → bump versi → konsumen build-time pin tag baru + reinstall + rebuild. Konsumen runtime ikut otomatis via cascade `:root` shell.

Setiap konsumen build-time meng-emit SALINAN `:root` dari versi yang ia pasang (`@theme static`), dan remote yang termuat belakangan menang. Jadi:
- **Menambah token** (mis. `--color-*-ink`, v0.2.0) aman bertahap — salinan lama tak mendeklarasikannya. Yang wajib lebih dulu tayang: override tema gelap di shell, supaya remote yang memakai token baru tak merender nilai terangnya di tema gelap.
- **Mengubah nilai token** yang sudah ada butuh SEMUA konsumen naik versi dan tayang bersamaan; kalau tidak, warnanya bergantung urutan muat stylesheet.

| Versi | Isi |
|---|---|
| v0.2.0 | `--color-success-ink` `#137537`, `--color-danger-ink` `#b91c1c`, `--color-info-ink` `#1d4ed8` + `semanticInk` di `tokens.ts` + uji kontras |
| v0.1.1 | `@theme static` (emit penuh ke `:root`) |
| v0.1.0 | brand emerald + neutral suite + semantik + radius/shadow |
