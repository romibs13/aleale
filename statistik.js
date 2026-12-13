/*
 * Statistik pengunjung Museum Virtual Ketapang (ringan).
 * Mengirim catatan kecil (± 200 byte) ke Google Sheet lewat Google Apps Script:
 *   - kunjungan: saat pemain menekan "Masuk museum" (nama, asal, karakter)
 *   - klik-wa  : saat tombol WhatsApp di katalog UMKM ditekan
 * Data langsung ke Google, tidak lewat server hosting. Game tidak menunggu balasan.
 * Panduan pemasangan: panduan-statistik/PANDUAN.md
 */
(function (global) {
  'use strict';

  // Tempel alamat Web App Apps Script di sini (berakhiran /exec). Kosong = statistik mati.
  const URL_STATISTIK = 'https://script.google.com/macros/s/AKfycby-W1adNRzxsVACdaj1oAzGAlWd4_GX2BOiLyZIAtcoAl913PmU-6-TM_3xw7CtS31u/exec';

  const KEY_ID = 'ketapang-stat-id', KEY_N = 'ketapang-stat-n';

  function simpan(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (_) { }
    return null;
  }

  // Kode acak per browser untuk menghitung pengunjung unik (bukan identitas orang)
  function idPengunjung() {
    let id = simpan(KEY_ID);
    if (!id) {
      id = (global.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
      simpan(KEY_ID, id);
    }
    return id;
  }

  function perangkat() {
    const ua = navigator.userAgent || '';
    if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'Tablet';
    if (/Mobi|Android|iPhone|iPod/i.test(ua)) return 'HP';
    return 'Komputer';
  }

  function kirim(data) {
    if (!URL_STATISTIK) return false;
    const body = JSON.stringify(Object.assign({ id: idPengunjung(), perangkat: perangkat() }, data));
    try {
      // text/plain agar tidak perlu izin CORS tambahan dari Google
      if (navigator.sendBeacon && navigator.sendBeacon(URL_STATISTIK, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return true;
    } catch (_) { }
    try {
      fetch(URL_STATISTIK, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }).catch(() => { });
      return true;
    } catch (_) {
      return false;
    }
  }

  let kunjunganTercatat = false;

  global.MuseumStat = {
    aktif: () => !!URL_STATISTIK,

    /** Sekali per buka halaman. d: { nama, asal, karakter } */
    kunjungan(d) {
      if (kunjunganTercatat || !URL_STATISTIK) return;
      kunjunganTercatat = true;
      const ke = (Number(simpan(KEY_N)) || 0) + 1;
      simpan(KEY_N, String(ke));
      kirim({ jenis: 'kunjungan', ke: ke, nama: d.nama, asal: d.asal, karakter: d.karakter || '' });
    },

    /** d: { aksi: pesan | pre-order | tanya-stok | daftar-booth, booth, umkm, produk, qty } */
    klikWA(d) {
      kirim(Object.assign({ jenis: 'klik-wa' }, d));
    }
  };
})(window);
