# Donasi QRIS (V1 dinamis + V2 statis)

- QRIS V1: dibuat lewat BuatQris API, biaya admin ditambahkan ke pembeli, nominal sudah terisi di QR, status lunas otomatis.
- QRIS V2: QR statis DANA Bisnis kamu, tanpa biaya admin, konfirmasi manual.

## Pasang di Vercel
1. Upload folder ini ke GitHub, lalu Import di vercel.com (tanpa build command).
2. Settings → Environment Variables, isi `BUATQRIS_ACCOUNT_ID` dan `BUATQRIS_SECRET`.
3. Uji dulu dengan `TEST_MODE=1`, lalu hapus variabel itu untuk produksi.
4. Deploy ulang setiap mengubah environment variable.

## Keamanan
- Token hanya dibaca server (folder `api/` dan `lib/`); browser tidak pernah melihatnya.
- Token pernah ditempel di chat: buka dasbor BuatQris → Open API → Regenerate Token, lalu pakai token baru di Vercel.
