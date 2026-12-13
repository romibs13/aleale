/**
 * Statistik Museum Virtual Ketapang
 * ---------------------------------
 * Menerima catatan kunjungan (nama, asal) dan klik WhatsApp katalog UMKM dari game,
 * lalu menuliskannya ke Google Sheet ini. Tempel seluruh isi file ini di
 * Ekstensi > Apps Script pada Google Sheet Anda. Panduan lengkap: PANDUAN.md.
 *
 * Tab yang dibuat otomatis:
 *   - Kunjungan : satu baris setiap pemain menekan "Masuk museum"
 *   - Klik WA   : satu baris setiap tombol WhatsApp di katalog UMKM ditekan
 *   - Ringkasan : angka total & tabel otomatis untuk laporan
 */

const ZONA = 'Asia/Jakarta';

const TAB = {
  'kunjungan': {
    nama: 'Kunjungan',
    kolom: ['Waktu', 'Tanggal', 'Bulan', 'ID Pengunjung', 'Kunjungan ke-', 'Nama', 'Asal', 'Karakter', 'Perangkat']
  },
  'klik-wa': {
    nama: 'Klik WA',
    kolom: ['Waktu', 'Tanggal', 'Bulan', 'ID Pengunjung', 'Aksi', 'Booth', 'UMKM', 'Produk', 'Jumlah', 'Perangkat']
  }
};

/** Dipanggil game (POST). Selalu membalas singkat; game tidak menunggu balasan ini. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const def = TAB[d.jenis];
    if (!def) return balas('jenis tidak dikenal');
    lock.waitLock(10000);
    const sh = siapkanTab(def);
    const now = new Date();
    const awal = [
      now,
      Utilities.formatDate(now, ZONA, 'yyyy-MM-dd'),
      Utilities.formatDate(now, ZONA, 'yyyy-MM'),
      bersih(d.id, 40)
    ];
    const baris = d.jenis === 'kunjungan'
      ? awal.concat([angka(d.ke, 1), bersih(d.nama, 30), rapikanAsal(d.asal), bersih(d.karakter, 30), bersih(d.perangkat, 12)])
      : awal.concat([bersih(d.aksi, 30), angka(d.booth, ''), bersih(d.umkm, 60), bersih(d.produk, 80), angka(d.qty, ''), bersih(d.perangkat, 12)]);
    sh.appendRow(baris);
    return balas('ok');
  } catch (err) {
    return balas('gagal');
  } finally {
    try { lock.releaseLock(); } catch (_) { }
  }
}

/** Dibuka lewat browser untuk mengecek alamat Web App sudah benar. */
function doGet() {
  return balas('Statistik Museum Virtual Ketapang aktif.');
}

/** Jalankan SEKALI dari editor (pilih "siapkan" lalu klik Jalankan) untuk membuat semua tab. */
function siapkan() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(ZONA);
  Object.keys(TAB).forEach(k => siapkanTab(TAB[k]));
  buatRingkasan(ss);
}

function siapkanTab(def) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(def.nama);
  if (sh) return sh;
  sh = ss.insertSheet(def.nama);
  sh.appendRow(def.kolom);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, def.kolom.length).setFontWeight('bold').setBackground('#0e5a55').setFontColor('#ffffff');
  sh.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');
  sh.getRange('B:C').setNumberFormat('@');   // Tanggal & Bulan disimpan sebagai teks agar mudah dikelompokkan
  sh.autoResizeColumns(1, def.kolom.length);
  return sh;
}

function buatRingkasan(ss) {
  let sh = ss.getSheetByName('Ringkasan');
  if (!sh) sh = ss.insertSheet('Ringkasan', 0);
  sh.clear();
  sh.getRange('A1').setValue('Ringkasan Statistik Museum Virtual Ketapang').setFontSize(14).setFontWeight('bold');
  const angkaUtama = [
    ['Total kunjungan', '=COUNTA(Kunjungan!A2:A)'],
    ['Pengunjung unik', '=IFERROR(COUNTUNIQUE(Kunjungan!D2:D),0)'],
    ['Kunjungan hari ini', '=COUNTIF(Kunjungan!B2:B,TEXT(TODAY(),"yyyy-mm-dd"))'],
    ['Kunjungan bulan ini', '=COUNTIF(Kunjungan!C2:C,TEXT(TODAY(),"yyyy-mm"))'],
    ['Total klik WhatsApp UMKM', "=COUNTA('Klik WA'!A2:A)"],
    ['Klik pesan produk', "=COUNTA('Klik WA'!A2:A)-COUNTIF('Klik WA'!E2:E,\"daftar-booth\")"],
    ['Minat mengisi booth kosong', "=COUNTIF('Klik WA'!E2:E,\"daftar-booth\")"]
  ];
  angkaUtama.forEach((r, i) => {
    sh.getRange(3 + i, 1).setValue(r[0]);
    sh.getRange(3 + i, 2).setFormula(r[1]).setFontWeight('bold');
  });
  const tabel = [
    ['D', 'Kunjungan per bulan', "=QUERY(Kunjungan!C2:C,\"select C, count(C) where C <> '' group by C order by C desc label C 'Bulan', count(C) 'Kunjungan'\",0)"],
    ['G', 'Asal pengunjung terbanyak', "=QUERY(Kunjungan!G2:G,\"select G, count(G) where G <> '' group by G order by count(G) desc limit 25 label G 'Asal', count(G) 'Kunjungan'\",0)"],
    ['J', 'Klik WA per UMKM', "=QUERY('Klik WA'!F2:G,\"select F, G, count(G) where G <> '' group by F, G order by count(G) desc label F 'Booth', G 'UMKM', count(G) 'Klik'\",0)"],
    ['N', 'Produk paling diminati', "=QUERY('Klik WA'!G2:H,\"select H, G, count(H) where H <> '' group by H, G order by count(H) desc limit 25 label H 'Produk', G 'UMKM', count(H) 'Klik'\",0)"]
  ];
  tabel.forEach(t => {
    sh.getRange(t[0] + '2').setValue(t[1]).setFontWeight('bold');
    sh.getRange(t[0] + '3').setFormula(t[2]);
  });
  sh.getRange('A3:A9').setFontColor('#3d2f17');
  sh.setColumnWidth(1, 230);
}

/* ---------- Pembantu ---------- */
function balas(t) {
  return ContentService.createTextOutput(t);
}

// Teks dari pengunjung: satu baris, dibatasi panjangnya, dan tidak bisa dijalankan sebagai rumus.
function bersih(v, max) {
  let s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max || 60);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// "ketapang", "KETAPANG " -> "Ketapang" agar asal yang sama terhitung satu kelompok
function rapikanAsal(v) {
  return bersih(v, 40).toLowerCase().replace(/(^|[\s\-\/(])(\S)/g, (m, a, b) => a + b.toUpperCase());
}

function angka(v, kosong) {
  const n = Number(v);
  return isFinite(n) && n > 0 ? Math.round(n) : kosong;
}
