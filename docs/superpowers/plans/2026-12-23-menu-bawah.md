# Menu Bawah Implementation Plan

**Goal:** Menu bawah HP mengambang dengan cincin batas rugi dan tombol catat di jangkauan jempol.
**Architecture:** Porsi sisa batas dihitung di `core.js` dan dipakai halaman Hari ini serta menu. Menu HP menjadi komponen `TabBar.jsx`; sidebar desktop tetap di `App.jsx`.
**Tech Stack:** React 19, Tailwind 4, lucide-react, node:test. Tanpa dependensi baru.
**Spec:** docs/superpowers/specs/2026-12-23-menu-bawah-design.md

## Review Focus
- Batas rugi 0: porsi 0, bukan NaN.
- Rugi melewati batas: porsi 0, cincin kosong merah.
- Layar 320px: label tidak terpotong, tidak ada scroll horizontal.
- Notifikasi dan akhir halaman tidak tertutup menu.
- Mode gelap, terang, dan kurangi gerakan.

### Task 1: Porsi sisa batas
- [x] Tes gagal di `tests/core.test.mjs`: `limitShare({limit:100,left:62})===0.62`, `{limit:0,left:0}` → 0, `{limit:100,left:0}` → 0.
- [x] `limitShare(st) -> number` di `src/lib/core.js`; pakai di `Today.jsx`.
- [x] `Ring` di `ui.jsx` menerima `width` dan `track`, supaya bisa dipakai kecil di menu.

### Task 2: TabBar
- [x] `src/components/TabBar.jsx`: `TabBar({ tabs, tab, onTab, share, onAdd })`.
- [x] `App.jsx`: pakai TabBar, hapus tombol + di header HP, naikkan jarak bawah.
- [x] `Toast.jsx`: naikkan posisi di HP.
- [x] `npm test`, `npm run build`, lalu periksa di browser: 320/390px, terang/gelap, desktop.
