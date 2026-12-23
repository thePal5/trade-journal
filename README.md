# Jurnal Trading

Jurnal dan laporan harian trading. React, Tailwind CSS, dan Vite. Data disimpan di browser (localStorage), tanpa server.

    npm install
    npm run dev               # mode pengembangan
    npm test                  # tes hitungan
    npm run build             # dist/ : versi hosting, bisa dipasang di HP
    npm run build:satu-file   # dist-satu-file/index.html : satu file, buka langsung

- `src/lib/core.js`: hitungan P/L, risiko, batas rugi, rekap
- `src/lib/store.js`: penyimpanan dan cadangan
- `src/screens/`: Hari ini, Laporan, Riwayat, layar awal
- `src/components/`: komponen tampilan dan formulir
- `src/index.css`: warna terang dan gelap
