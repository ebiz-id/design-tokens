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

Aturan: teks berwarna peran memakai `-ink` bila peran itu punya `-ink`; kalau tidak, `-500`. Setiap warna teks peran wajib ≥ 4,5:1 (WCAG AA teks biasa) di atas `surface`, `surface-soft`, dan `-weak`-nya sendiri — dijaga `test/contrast.test.mjs`. `success-500` (3,30:1 di atas putih, 2,96:1 di atas `success-weak`, efinance-UX-007) dan `warning-500` (3,19:1) tak lolos sebagai teks, jadi keduanya punya `-ink`; jangan menulis `text-success-500`/`text-warning-500` untuk teks.

Utang terukur: `danger-500` di atas `danger-weak` = 4,41:1 (lolos di atas putih 4,83:1). Memperbaikinya = mengubah NILAI token, bukan menambah; lihat "Versi" soal kenapa itu butuh semua konsumen naik serentak.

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
- **Menambah token** (mis. `--color-success-ink`, v0.2.0) aman bertahap — salinan lama tak mendeklarasikannya. Yang wajib lebih dulu tayang: override tema gelap di shell, supaya remote yang memakai token baru tak merender nilai terangnya di tema gelap.
- **Mengubah nilai token** yang sudah ada butuh SEMUA konsumen naik versi dan tayang bersamaan; kalau tidak, warnanya bergantung urutan muat stylesheet.

| Versi | Isi |
|---|---|
| v0.2.0 | `--color-success-ink` (`#137537`) + `semanticInk` di `tokens.ts` + uji kontras |
| v0.1.1 | `@theme static` (emit penuh ke `:root`) |
| v0.1.0 | brand emerald + neutral suite + semantik + radius/shadow |
