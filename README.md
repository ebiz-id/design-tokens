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

Aturan: teks berwarna peran memakai `-ink`, bukan `-500`. Setiap `-ink` wajib ≥ 4,5:1 (WCAG AA teks biasa) di atas `surface`, `surface-soft`, `bg` (latar halaman), dan `-weak`-nya sendiri — dijaga `test/contrast.test.mjs`.

| Peran | `-500` sebagai teks (putih · `-weak`) | `-ink` (putih · `-weak` · `bg`) |
|---|---|---|
| success | 3,30 · **2,96** (efinance-UX-007) | `#137537` 5,79 · 5,20 · 5,01 |
| warning | 3,19 · 2,95 | `#a14a07` 6,00 · 5,56 · 5,19 |
| danger | 4,83 · **4,41** | `#b91c1c` 6,47 · 5,91 · 5,60 |
| info | 5,17 · 4,55 | `#1d4ed8` 6,70 · 5,90 · 5,80 |

`text-success-500` dan `text-warning-500` gagal AA di mana pun — jangan dipakai untuk teks. `text-danger-500` lolos di atas putih tapi gagal di atas `danger-weak` — kelima konsumen sudah pindah ke `text-danger-ink` (DANGER-INK-01), dijaga uji di repo masing-masing. `--color-bg` (latar halaman, `neutral-100`) masuk kontrak sejak v0.4.0: teks peran sering ditulis langsung di halaman tanpa kartu (legenda tabel, judul pemisah), dan `warning-ink` lama `#b45309` hanya 4,35:1 di sana (WARNING-INK-01).

Tema gelap (shell `src/theme/themes.css`, `:root[data-theme="…"]`) WAJIB me-override setiap `-ink`: nilai terangnya hijau/oranye tua yang tenggelam di latar gelap.

## Isian pembawa teks: `--color-primary-solid` · `-hover` · `--color-on-primary`
Tombol utama, tab/chip terpilih, lencana & avatar ber-isian = **latar berisi teks**. Tugas ini punya pasangan token sendiri, bukan langkah skala `brand-*` (BRAND-SOLID-01, efinance-UX-008):

| Token | Terang (paket) | Utilitas |
|---|---|---|
| `--color-primary-solid` | `var(--color-brand-700)` #047857 | `bg-primary-solid`, `border-primary-solid` |
| `--color-primary-solid-hover` | `var(--color-brand-800)` #065f46 | `hover:bg-primary-solid-hover` |
| `--color-on-primary` | `#ffffff` | `text-on-primary` |

Teks putih di atas `brand-600` = 3,77:1, di atas `brand-500` = 2,54:1 (gagal AA); di atas `primary-solid` = 5,48:1, `-hover` = 7,68:1. Tema gelap shell membalik skala brand (700+ = teks hijau terang — `bg-brand-700` gelap = 3,15:1 untuk teks putih), jadi tema yang membalik skala WAJIB menimpa ketiga token ini; tema yang hanya mengganti rona (warm) cukup memilih langkahnya sendiri. Kontrak: `on-primary` ≥ 4,5:1 di atas `-solid` dan `-solid-hover` — nilai paket di `test/contrast.test.mjs`, tiap tema di shell `src/theme/themeContrast.test.ts`.

## Cara konsumsi
**Build-time (install)** — app yang memakai utilitas Tailwind warna (`bg-brand-*`, `bg-surface`, dst):
```jsonc
// package.json — TARBALL tag, bukan `github:`: image build alpine tanpa git
"@ospro/design-tokens": "https://github.com/ebiz-id/design-tokens/archive/refs/tags/v0.4.0.tar.gz"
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
| v0.4.0 | **Nilai berubah:** `--color-warning-ink` `#b45309` → `#a14a07` (+ `semanticInk.warning`) — latar halaman 4,35 → 5,19:1, putih 5,02 → 6,00, `warning-weak` 4,65 → 5,56; `--color-bg` masuk uji kontras setiap `-ink` (WARNING-INK-01). Semua konsumen build-time wajib naik ke versi ini |
| v0.3.0 | `--color-primary-solid` (alias `brand-700`), `--color-primary-solid-hover` (alias `brand-800`), `--color-on-primary` `#ffffff` + `role.primarySolid/primarySolidHover/onPrimary` di `tokens.ts` + uji kontras isian (BRAND-SOLID-01) |
| v0.2.0 | `--color-success-ink` `#137537`, `--color-danger-ink` `#b91c1c`, `--color-info-ink` `#1d4ed8` + `semanticInk` di `tokens.ts` + uji kontras |
| v0.1.1 | `@theme static` (emit penuh ke `:root`) |
| v0.1.0 | brand emerald + neutral suite + semantik + radius/shadow |
