# Desain: menu bawah (HP)

**Tujuan.** Menu bawah terasa milik jurnal trading, sisa batas rugi terlihat dari semua tab, dan "Catat trade" mudah dijangkau jempol.

**Bukan tujuan.** Tampilan desktop, isi halaman, dan cara hitung batas rugi tidak berubah.

**Batasan.** Tanpa dependensi baru. Mode terang/gelap, lebar 320px, safe area iOS, pembaca layar, fokus keyboard, dan `prefers-reduced-motion` tetap didukung. Menu tidak ikut tercetak.

## Pendekatan
1. **Menu mengambang + cincin batas rugi + tombol catat terpisah (dipilih).** Menyelesaikan tampilan dan jangkauan sekaligus. Konsekuensi: "Catat trade" di HP tinggal ikon +.
2. Hanya ganti gaya menu. Lebih kecil, tetapi tombol catat tetap sulit dijangkau.

## Desain
- Kapsul mengambang berisi tiga tab; label selalu tampil. Penanda tab aktif bergeser seperti `Segmented`.
- Ikon "Hari ini" adalah cincin kecil: panjang = sisa / batas; hijau di atas 50%, oranye di atas 20%, selebihnya merah. Ambang dan warnanya sama dengan `Ring`.
- Nama aksesibel tab: "Hari ini, sisa batas rugi 62%".
- Tombol + biru bulat di kanan kapsul, `aria-label="Catat trade"`. Header HP tinggal berisi Pengaturan.
- Notifikasi dan jarak bawah halaman dinaikkan supaya tidak tertutup menu.

## Diserahkan ke pembuat
Ukuran persis, bayangan, dan ketebalan garis.
