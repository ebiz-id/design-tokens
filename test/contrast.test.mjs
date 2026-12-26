// Kontrak kontras token peran (efinance-UX-007): setiap peran punya `--color-<peran>-ink` (warna TEKS) yang
// ≥ 4,5:1 (WCAG AA teks biasa) di atas surface, surface-soft, latar halaman (`--color-bg`: teks tanpa kartu, mis. legenda
// tabel & judul pemisah), dan `--color-<peran>-weak`-nya sendiri (pasangan lencana). Latar halaman masuk kontrak sejak
// v0.4.0 (WARNING-INK-01). Nilai dibaca dari tokens.css; alias var() diselesaikan seperti cascade di :root.
// Isian pembawa teks (BRAND-SOLID-01, efinance-UX-008): --color-on-primary ≥ 4,5:1 di atas --color-primary-solid dan
// --color-primary-solid-hover (nilai paket = tema terang; tiap tema shell dijaga themeContrast.test.ts).
// Jalankan: `node --test`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../tokens.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const ts = readFileSync(new URL("../tokens.ts", import.meta.url), "utf8");

const vars = new Map([...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
function hex(name, seen = new Set()) {
  const raw = vars.get(name);
  if (raw === undefined) throw new Error(`${name} tak ada di tokens.css`);
  if (seen.has(name)) throw new Error(`alias melingkar di ${name}`);
  seen.add(name);
  const alias = raw.match(/^var\((--[\w-]+)\)$/);
  if (alias) return hex(alias[1], seen);
  if (!/^#[0-9a-f]{6}$/i.test(raw)) throw new Error(`${name} bukan #rrggbb: "${raw}"`);
  return raw.toLowerCase();
}
function luminance(h) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const round2 = (n) => Math.round(n * 100) / 100;

const AA = 4.5;
const ROLES = ["success", "warning", "danger", "info"];

test("kontrol positif: pasangan lama -500 di atas -weak yang diukur di layar hidup", () => {
  assert.equal(round2(contrast(hex("--color-success-500"), hex("--color-success-weak"))), 2.96); // efinance-UX-007
  assert.equal(round2(contrast(hex("--color-danger-500"), hex("--color-danger-weak"))), 4.41);
  // Tinta peringatan lama (≤ v0.3.0) lolos di atas kartu putih, gagal langsung di latar halaman — /efinance/persediaan/hpp.
  assert.equal(round2(contrast("#b45309", hex("--color-surface"))), 5.02);
  assert.equal(round2(contrast("#b45309", hex("--color-bg"))), 4.35);
});

for (const role of ROLES) {
  for (const bg of ["--color-surface", "--color-surface-soft", "--color-bg", `--color-${role}-weak`]) {
    test(`${role}: teks --color-${role}-ink di atas ${bg} ≥ ${AA}:1`, () => {
      const ratio = contrast(hex(`--color-${role}-ink`), hex(bg));
      assert.ok(ratio >= AA, `--color-${role}-ink ${hex(`--color-${role}-ink`)} di atas ${bg} ${hex(bg)} = ${round2(ratio)}:1`);
    });
  }
}

test("tokens.ts mencerminkan tokens.css (semantic + semanticInk)", () => {
  const obj = (name) => {
    const body = ts.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\}`))?.[1];
    assert.ok(body, `export ${name} tak ada di tokens.ts`);
    return Object.fromEntries([...body.matchAll(/(\w+):\s*"(#[0-9a-f]{6})"/gi)].map((m) => [m[1], m[2].toLowerCase()]));
  };
  for (const [role, value] of Object.entries(obj("semantic"))) assert.equal(value, hex(`--color-${role}-500`), `semantic.${role}`);
  const ink = obj("semanticInk");
  assert.deepEqual(Object.keys(ink).sort(), [...ROLES].sort());
  for (const role of ROLES) assert.equal(ink[role], hex(`--color-${role}-ink`), `semanticInk.${role}`);
});

test("kontrol positif: teks putih di atas isian brand lama = 3,77:1 (brand-600) dan 2,54:1 (brand-500) — efinance-UX-008", () => {
  assert.equal(round2(contrast("#ffffff", hex("--color-brand-600"))), 3.77);
  assert.equal(round2(contrast("#ffffff", hex("--color-brand-500"))), 2.54);
});

for (const fill of ["--color-primary-solid", "--color-primary-solid-hover"]) {
  test(`isian pembawa teks: --color-on-primary di atas ${fill} ≥ ${AA}:1`, () => {
    const ratio = contrast(hex("--color-on-primary"), hex(fill));
    assert.ok(ratio >= AA, `--color-on-primary ${hex("--color-on-primary")} di atas ${fill} ${hex(fill)} = ${round2(ratio)}:1`);
  });
}

test("isian pembawa teks: hover terbedakan dari rest (umpan balik terlihat)", () => {
  assert.notEqual(hex("--color-primary-solid-hover"), hex("--color-primary-solid"));
});

test("tokens.ts mencerminkan isian pembawa teks (role.primarySolid/primarySolidHover/onPrimary)", () => {
  const body = ts.match(/export const role = \{([\s\S]*?)\}/)?.[1];
  assert.ok(body, "export role tak ada di tokens.ts");
  const brandBody = ts.match(/export const brand = \{([\s\S]*?)\}/)?.[1];
  const brandTs = Object.fromEntries([...brandBody.matchAll(/(\d+):\s*"(#[0-9a-f]{6})"/gi)].map((m) => [m[1], m[2].toLowerCase()]));
  const val = (key) => {
    const raw = body.match(new RegExp(`\\b${key}:\\s*([^,\\n]+)`))?.[1]?.trim();
    assert.ok(raw, `role.${key} tak ada`);
    const ref = raw.match(/^brand\[(\d+)\]$/);
    return (ref ? brandTs[ref[1]] : raw.replace(/"/g, "")).toLowerCase();
  };
  assert.equal(val("primarySolid"), hex("--color-primary-solid"));
  assert.equal(val("primarySolidHover"), hex("--color-primary-solid-hover"));
  assert.equal(val("onPrimary"), hex("--color-on-primary"));
});
