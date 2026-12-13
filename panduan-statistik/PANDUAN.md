# Panduan Statistik Pengunjung Museum Virtual Ketapang

Statistik ini mencatat dua hal ke **Google Sheet milik Anda**:

| Tab | Kapan tercatat | Isi |
|---|---|---|
| **Kunjungan** | Pemain menekan "Masuk museum" (sekali per buka halaman) | Waktu, ID pengunjung acak, kunjungan ke-berapa, nama, asal, karakter, perangkat (HP/Tablet/Komputer) |
| **Klik WA** | Tombol WhatsApp di katalog UMKM ditekan | Waktu, ID pengunjung acak, aksi (pesan / pre-order / tanya-stok / daftar-booth), booth, UMKM, produk, jumlah |
| **Ringkasan** | Otomatis dari dua tab di atas | Total kunjungan, pengunjung unik, kunjungan hari ini & bulan ini, total klik WA, minat mengisi booth, tabel per bulan, asal terbanyak, klik per UMKM, produk paling diminati |

Data dikirim langsung dari browser pengunjung ke Google, **tidak lewat hosting Anda**, dan game tidak menunggu balasannya. Jadi tidak ada beban tambahan ke hosting maupun aplikasi.

Waktu pemasangan sekitar 10 menit dan cukup dilakukan sekali.

---

## Langkah 1: Buat Google Sheet

1. Buka **https://sheets.new** dengan akun Google lembaga Anda.
2. Beri nama, misalnya **Statistik Museum Virtual Ketapang**.

## Langkah 2: Tempel skrip

1. Di Google Sheet tadi, klik menu **Ekstensi → Apps Script** (bahasa Inggris: *Extensions → Apps Script*).
2. Hapus semua isi editor (`function myFunction() {}`).
3. Buka file `panduan-statistik/apps-script.gs` dari folder proyek, salin **seluruh** isinya, lalu tempel di editor.
4. Klik ikon **Simpan** (💾). Beri nama proyek, misalnya *Statistik Museum*.

## Langkah 3: Siapkan tab (sekali saja)

1. Di bilah atas editor, pada daftar fungsi pilih **`siapkan`**, lalu klik **Jalankan** (▶).
2. Google akan meminta izin:
   - Klik **Tinjau izin** dan pilih akun Anda.
   - Jika muncul "Google belum memverifikasi aplikasi ini", klik **Lanjutan**, lalu **Buka Statistik Museum (tidak aman)**. Peringatan ini wajar karena skripnya buatan sendiri, bukan aplikasi dari toko.
   - Klik **Izinkan**.
3. Kembali ke Google Sheet. Sekarang ada tab **Ringkasan**, **Kunjungan**, dan **Klik WA**.

## Langkah 4: Terbitkan sebagai Web App

1. Di editor Apps Script, klik **Terapkan → Deployment baru** (*Deploy → New deployment*).
2. Klik ikon roda gigi di samping "Pilih jenis", lalu pilih **Aplikasi web** (*Web app*).
3. Isi:
   - **Deskripsi**: Statistik Museum
   - **Jalankan sebagai**: **Saya** (akun Anda)
   - **Yang memiliki akses**: **Siapa saja** (*Anyone*)
4. Klik **Terapkan**, lalu salin **URL aplikasi web**. Bentuknya seperti:
   `https://script.google.com/macros/s/AKfy.................../exec`
5. Cek: buka URL itu di tab browser baru. Jika muncul tulisan **Statistik Museum Virtual Ketapang aktif.**, berarti sudah benar.

"Siapa saja" di sini hanya berarti game boleh **mengirim** data ke Sheet. Isi Sheet tetap hanya bisa dilihat oleh akun Anda dan orang yang Anda bagikan.

## Langkah 5: Pasang URL di game

1. Buka file `statistik.js` di folder proyek.
2. Isi baris ini dengan URL dari Langkah 4:
   ```js
   const URL_STATISTIK = 'https://script.google.com/macros/s/AKfy.../exec';
   ```
3. Unggah ulang ke hosting file-file berikut: `statistik.js`, `index.html`, `umkm-katalog.js`, `sw.js`.

Setelah URL diisi, teks di layar nama otomatis berubah menjadi pemberitahuan bahwa nama dan asal dicatat untuk statistik. Selama URL masih kosong, statistik mati dan teks lama tetap tampil.

## Langkah 6: Uji

1. Buka museum virtual, isi nama dan asal, lalu tekan **Masuk museum**.
2. Dalam beberapa detik, satu baris baru muncul di tab **Kunjungan**.
3. Buka katalog salah satu booth UMKM dan tekan tombol WhatsApp. Satu baris muncul di tab **Klik WA**.

---

## Catatan penting

- **Mengubah skrip nanti:** setelah mengedit skrip, klik **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan**. URL tetap sama, jadi `statistik.js` tidak perlu diubah.
- **Membuat grafik:** di tab Ringkasan, blok tabel (misalnya "Kunjungan per bulan"), lalu **Sisipkan → Diagram**.
- **Pengunjung unik:** dihitung dari kode acak yang disimpan di browser pengunjung. Orang yang membuka dari HP dan laptop terhitung dua. Jika pengunjung menghapus data browser, ia terhitung baru.
- **Klik WA** adalah niat memesan, bukan bukti transaksi.
- **Penulisan asal dirapikan otomatis** ("ketapang", "KETAPANG" menjadi "Ketapang"), tetapi ejaan yang berbeda ("Ktp", "Kab. Ketapang") tetap terhitung terpisah. Sesekali rapikan manual bila perlu.

## Perlindungan data pribadi (UU No. 27 Tahun 2022)

Nama dan asal termasuk data pribadi. Agar aman:

1. **Batasi akses Sheet** hanya untuk tim pengelola. Jangan bagikan link Sheet secara publik.
2. **Gunakan untuk statistik saja**, sesuai pemberitahuan di layar nama. Jangan dipakai untuk promosi tanpa izin.
3. **Untuk laporan ke pihak luar, cukup pakai angka** dari tab Ringkasan, misalnya "1.250 pengunjung dari 48 kota", tanpa daftar nama.
4. **Layani permintaan hapus.** Jika ada pengunjung yang meminta namanya dihapus, cari dan hapus barisnya di tab Kunjungan.
5. **Pertimbangkan batas simpan**, misalnya hapus nama yang lebih dari 1–2 tahun dan biarkan angkanya saja.
