/* =====================================================================
   Katalog Produk UMKM — Galeri UMKM & Pusat Oleh-Oleh Ketapang (Tahap 1)
   ---------------------------------------------------------------------
   - Data dibaca dari umkm-katalog-data.js (dikelola admin).
   - buildEtalase(THREE): etalase 3D bertingkat dua sisi berisi kartu produk.
   - open({onClose}): panel katalog (cari, filter kategori, detail produk,
     tombol "Pesan via WhatsApp"). Transaksi terjadi langsung dengan penjual;
     museum tidak memproses pembayaran.
   ===================================================================== */
(function (global) {
  'use strict';

  // Data utama: window.UMKM_KATALOG_DATA dari umkm-katalog-data.js (dimuat lewat <script>).
  // Cadangan: umkm-katalog.json via fetch (mis. untuk sumber data online di tahap berikutnya).
  const DATA_URL = 'umkm-katalog.json';
  const STOK = {
    'tersedia': { label: 'Tersedia', cls: 'ok', color: '#2e8b57' },
    'terbatas': { label: 'Stok terbatas', cls: 'low', color: '#d98a12' },
    'pre-order': { label: 'Pre-order', cls: 'po', color: '#2f6fb5' },
    'habis': { label: 'Habis', cls: 'out', color: '#7d8587' }
  };
  const EMOJI_FONT = "'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";

  let data = null;
  let loadPromise = null;
  const listeners = [];

  /* ---------------- Data ---------------- */
  function normalize(raw) {
    const kategori = Array.isArray(raw.kategori) ? raw.kategori : [];
    const umkm = Array.isArray(raw.umkm) ? raw.umkm : [];
    const umkmById = {};
    umkm.forEach(u => {
      if (!u || !u.id) return;
      u.contoh = typeof u.contoh === 'boolean' ? u.contoh : !!raw.contoh;
      umkmById[u.id] = u;
    });
    const produk = (Array.isArray(raw.produk) ? raw.produk : [])
      .filter(p => p && p.id && p.nama)
      .map(p => ({
        ...p,
        harga: Number(p.harga) || 0,
        stok: STOK[p.stok] ? p.stok : 'tersedia',
        penjual: umkmById[p.umkm] || { id: p.umkm || '', nama: p.umkm || 'UMKM Ketapang', lokasi: '', wa: '', contoh: !!raw.contoh }
      }));
    return {
      contoh: umkm.some(u => u.contoh) || !!raw.contoh,
      diperbarui: raw.diperbarui || '',
      kontakPengelola: raw.kontakPengelola || '',
      kategori,
      umkm,
      produk
    };
  }

  function load(force) {
    if (loadPromise && !force) return loadPromise;
    const src = global.UMKM_KATALOG_DATA
      ? Promise.resolve(global.UMKM_KATALOG_DATA)
      : fetch(DATA_URL, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    loadPromise = src
      .then(raw => {
        data = normalize(raw);
        listeners.splice(0).forEach(fn => { try { fn(data); } catch (e) { console.warn('katalog', e); } });
        return data;
      })
      .catch(err => { loadPromise = null; throw err; });
    return loadPromise;
  }

  function onReady(fn) { if (data) fn(data); else listeners.push(fn); }

  /* ---------------- Utilitas ---------------- */
  const rupiah = n => n > 0 ? 'Rp ' + Math.round(n).toLocaleString('id-ID') : 'Tanya harga';
  // Harga tampilan: produk bervarian (hargaMulai: true) ditampilkan "mulai Rp …".
  const hargaTampil = p => (p.hargaMulai && p.harga > 0 ? 'mulai ' : '') + rupiah(p.harga);

  function tanggalID(iso) {
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function normWA(n) {
    let s = String(n || '').replace(/\D/g, '');
    if (s.startsWith('0')) s = '62' + s.slice(1);
    else if (s.startsWith('8')) s = '62' + s;
    return s.length >= 9 ? s : '';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function shade(hex, f) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    const v = m ? parseInt(m[1], 16) : 0x2f8c78;
    const ch = s => Math.max(0, Math.min(255, Math.round(((v >> s) & 255) * f)));
    return 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')';
  }

  function wrapText(ctx, text, maxW, maxLines) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width <= maxW || !cur) cur = t;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last + '…';
    }
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* Ilustrasi otomatis produk (dipakai bila foto kosong / gagal dimuat) */
  function drawIllustration(ctx, p, x, y, w, h) {
    const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.42, w * 0.05, x + w * 0.5, y + h * 0.5, w * 0.75);
    g.addColorStop(0, shade(p.warna, 1.35));
    g.addColorStop(1, shade(p.warna, 0.72));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = '#fff';
    for (let i = -h; i < w; i += 22) {
      ctx.beginPath();
      ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 11, y + h); ctx.lineTo(x + i + 11 + h, y); ctx.lineTo(x + i + h, y);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.8, w * 0.28, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = Math.round(Math.min(w, h) * 0.5) + 'px ' + EMOJI_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(p.ikon || '🛍️', x + w / 2, y + h * 0.47);
  }

  const imgCache = {};
  function loadImage(src) {
    if (!src) return Promise.reject(new Error('no src'));
    if (!imgCache[src]) {
      imgCache[src] = new Promise((res, rej) => {
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => {
          // Saat dibuka sebagai file (file://) gambar dianggap lintas-origin dan akan "mencemari"
          // kanvas sehingga tidak bisa dipakai sebagai tekstur WebGL. Uji dulu di kanvas terpisah.
          try {
            const t = document.createElement('canvas');
            t.width = t.height = 2;
            const tc = t.getContext('2d');
            tc.drawImage(im, 0, 0, 2, 2);
            tc.getImageData(0, 0, 1, 1);
            res(im);
          } catch (e) { delete imgCache[src]; rej(e); }
        };
        im.onerror = () => { delete imgCache[src]; rej(new Error('img ' + src)); };
        im.src = src;
      });
    }
    return imgCache[src];
  }

  function drawCover(ctx, im, x, y, w, h) {
    const s = Math.max(w / im.width, h / im.height);
    const sw = w / s, sh = h / s;
    ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h);
  }

  const thumbCache = {};
  function illustrationURL(p) {
    if (thumbCache[p.id]) return thumbCache[p.id];
    const c = document.createElement('canvas');
    c.width = c.height = 320;
    drawIllustration(c.getContext('2d'), p, 0, 0, 320, 320);
    return (thumbCache[p.id] = c.toDataURL('image/png'));
  }

  /* ---------------- Etalase 3D ---------------- */
  function drawCard(ctx, p, im) {
    const W = 256, H = 320;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f7efe0';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    roundRect(ctx, 10, 10, W - 20, 196, 10);
    ctx.clip();
    if (im) drawCover(ctx, im, 10, 10, W - 20, 196);
    else drawIllustration(ctx, p, 10, 10, W - 20, 196);
    ctx.restore();
    const st = STOK[p.stok];
    ctx.font = 'bold 15px system-ui,sans-serif';
    const bw = ctx.measureText(st.label).width + 18;
    ctx.fillStyle = st.color;
    roundRect(ctx, W - 18 - bw, 18, bw, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.label, W - 18 - bw / 2, 31.5);
    ctx.fillStyle = '#1d2a2b';
    ctx.font = 'bold 21px Georgia,serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    let nf = 21;
    const fitsIn2 = () => { ctx.font = 'bold ' + nf + 'px Georgia,serif'; return wrapText(ctx, p.nama, W - 26, 99).length <= 2; };
    while (nf > 14 && !fitsIn2()) nf--;
    ctx.font = 'bold ' + nf + 'px Georgia,serif';
    wrapText(ctx, p.nama, W - 26, 2).forEach((ln, i) => ctx.fillText(ln, W / 2, 232 + i * (nf + 2)));
    ctx.fillStyle = '#e3b341';
    roundRect(ctx, 22, 268, W - 44, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#0e2f33';
    ctx.font = 'bold 24px system-ui,sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(hargaTampil(p), W / 2, 289);
    ctx.strokeStyle = '#b8862b';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);
  }

  const cardTexCache = {};
  function makeCardTexture(THREE, p) {
    if (cardTexCache[p.id]) return cardTexCache[p.id];
    const c = document.createElement('canvas');
    c.width = 256; c.height = 320;
    const ctx = c.getContext('2d');
    drawCard(ctx, p, null);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    if (p.foto) {
      loadImage(p.foto).then(im => { drawCard(ctx, p, im); tex.needsUpdate = true; }).catch(() => { });
    }
    return (cardTexCache[p.id] = tex);
  }

  function priceTagMaterial(THREE, p) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fbf6ec';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#0e2f33';
    ctx.fillRect(0, 0, 256, 44);
    ctx.strokeStyle = '#e3b341';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 122);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e3b341';
    let fs = 26;
    // Baris atas: isi/berat; produk bervarian tanpa isi -> "MULAI DARI"; selain itu nama produk
    const top = (p.isi || p.ukuran || (p.hargaMulai ? 'mulai dari' : p.nama) || '').toUpperCase();
    ctx.font = 'bold ' + fs + 'px system-ui,sans-serif';
    while (fs > 12 && ctx.measureText(top).width > 236) { fs--; ctx.font = 'bold ' + fs + 'px system-ui,sans-serif'; }
    ctx.fillText(top, 128, 24);
    ctx.fillStyle = '#0e2f33';
    const price = p.hargaMulai && !p.isi ? rupiah(p.harga) : hargaTampil(p);
    let ps = 44;
    ctx.font = 'bold ' + ps + 'px system-ui,sans-serif';
    while (ps > 18 && ctx.measureText(price).width > 238) { ps--; ctx.font = 'bold ' + ps + 'px system-ui,sans-serif'; }
    ctx.fillText(price, 128, 88);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return new THREE.MeshLambertMaterial({ map: tex, emissive: 0x4a4a4a, emissiveMap: tex });
  }

  function cardMaterial(THREE, p) {
    const tex = makeCardTexture(THREE, p);
    return new THREE.MeshLambertMaterial({ map: tex, emissive: 0x4a4a4a, emissiveMap: tex });
  }

  function makeSignTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 176;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 176);
    g.addColorStop(0, '#14474c');
    g.addColorStop(1, '#0b2a2e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 176);
    ctx.strokeStyle = '#e3b341';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 1004, 156);
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, 980, 132);
    ctx.fillStyle = '#e3b341';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 60px Georgia,serif';
    ctx.fillText('KATALOG PRODUK UMKM', 512, 72);
    ctx.fillStyle = '#e6f0ee';
    ctx.font = '30px system-ui,sans-serif';
    ctx.fillText('Lihat harga & pesan langsung ke penjual  •  tekan E', 512, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  /**
   * Etalase bertingkat dua sisi (sumbu panjang = x lokal, sisi depan +z & belakang -z).
   * Origin di lantai. Kartu produk diisi otomatis setelah data dimuat.
   * userData.obstacles = [[lx, lz, r], ...] dalam koordinat lokal etalase.
   */
  function buildEtalase(THREE) {
    const g = new THREE.Group();
    g.name = 'etalase-katalog-umkm';
    const L = 2.5;               // panjang etalase
    const PLINTH_H = 0.12;
    const STEP_D = 0.17;
    const SPINE = 0.07;          // setengah tebal panel tengah
    const TOPS = [1.12, 0.74, 0.36]; // tinggi tiap tingkat (dari dalam ke luar)

    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const M_DARK = mat(0x4a2c18), M_MID = mat(0x7a4a26), M_LIGHT = mat(0xb07a45);
    const M_GOLD = new THREE.MeshLambertMaterial({ color: 0xe3b341, emissive: 0x3a2a05 });
    const M_EMER = mat(0x1f6152), M_CREAM = mat(0xf2e6cc);
    const box = (w, h, d, m, x, y, z, par = g) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.castShadow = true; b.receiveShadow = true;
      par.add(b);
      return b;
    };

    const depth = (SPINE + STEP_D * TOPS.length) * 2 + 0.08;
    box(L + 0.14, PLINTH_H, depth, M_DARK, 0, PLINTH_H / 2, 0);
    box(L + 0.18, 0.03, depth + 0.04, M_GOLD, 0, PLINTH_H + 0.005, 0);
    box(L, TOPS[0] + 0.32, SPINE * 2, M_EMER, 0, PLINTH_H + (TOPS[0] + 0.32) / 2, 0);
    box(L + 0.04, 0.05, SPINE * 2 + 0.05, M_GOLD, 0, PLINTH_H + TOPS[0] + 0.34, 0);

    [-1, 1].forEach(s => {
      TOPS.forEach((top, k) => {
        const z = s * (SPINE + STEP_D * k + STEP_D / 2);
        box(L, top, STEP_D, k % 2 ? M_MID : M_LIGHT, 0, PLINTH_H + top / 2, z);
        box(L + 0.02, 0.035, STEP_D + 0.01, M_CREAM, 0, PLINTH_H + top + 0.012, z);
        box(L + 0.02, 0.06, 0.012, M_GOLD, 0, PLINTH_H + top - 0.06, z + s * (STEP_D / 2 + 0.004));
      });
    });
    // Panel ujung kiri-kanan
    [-L / 2 - 0.035, L / 2 + 0.035].forEach(x => box(0.07, TOPS[0] + 0.2, depth - 0.1, M_DARK, x, PLINTH_H + (TOPS[0] + 0.2) / 2, 0));

    // Papan nama di atas etalase (dua muka)
    const POST_H = 2.32;
    [-L / 2 - 0.04, L / 2 + 0.04].forEach(x => {
      box(0.09, POST_H, 0.09, M_DARK, x, POST_H / 2, 0);
      box(0.13, 0.08, 0.13, M_GOLD, x, POST_H + 0.04, 0);
    });
    const signTex = makeSignTexture(THREE);
    const signMats = [M_DARK, M_DARK, M_DARK, M_DARK,
      new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })];
    const sign = new THREE.Mesh(new THREE.BoxGeometry(L - 0.02, 0.43, 0.05), signMats);
    sign.position.set(0, POST_H - 0.3, 0);
    g.add(sign);
    box(L + 0.12, 0.05, 0.09, M_GOLD, 0, POST_H - 0.06, 0);

    // Slot kartu: 3 tingkat x 4 kartu per sisi
    const PER_ROW = 4;
    const slots = [];
    [1, -1].forEach(s => {
      TOPS.forEach((top, k) => {
        for (let i = 0; i < PER_ROW; i++) {
          const x = -L / 2 + (i + 0.5) * (L / PER_ROW);
          const z = s * (SPINE + STEP_D * k + STEP_D * 0.55);
          slots.push({ s, x, y: PLINTH_H + top + 0.03, z });
        }
      });
    });

    const cardGroup = new THREE.Group();
    g.add(cardGroup);
    const CW = 0.36, CH = 0.45;
    const cardGeo = new THREE.BoxGeometry(CW, CH, 0.022);
    cardGeo.translate(0, CH / 2, 0);
    const M_BACK = mat(0x5a3520);

    function fill(d) {
      while (cardGroup.children.length) cardGroup.remove(cardGroup.children[0]);
      const list = d.produk;
      if (!list.length) return;
      const texMats = list.map(p => cardMaterial(THREE, p));
      const half = slots.length / 2;
      slots.forEach((sl, idx) => {
        const side = idx < half ? 0 : 1;
        const pi = (idx - side * half + side * Math.ceil(list.length / 2)) % list.length;
        const m = [M_BACK, M_BACK, M_BACK, M_BACK, texMats[pi], M_BACK];
        const card = new THREE.Mesh(cardGeo, m);
        card.position.set(sl.x, sl.y, sl.z);
        card.rotation.y = sl.s > 0 ? 0 : Math.PI;
        card.rotation.x = -0.16; // sedikit bersandar ke belakang
        card.rotation.order = 'YXZ';
        card.castShadow = true;
        cardGroup.add(card);
      });
    }
    onReady(fill);
    load().catch(err => console.warn('Katalog UMKM gagal dimuat:', err));

    g.userData.obstacles = [[-0.85, 0, 0.75], [0, 0, 0.75], [0.85, 0, 0.75]];
    return g;
  }

  /* ---------------- Aset 3D: kantong plastik amplang (mitra Amplang Berdikari) ---------------- */
  const AMPLANG_SIZE = {
    kecil: { w: 0.15, h: 0.19, d: 0.05, label: '75 g' },
    sedang: { w: 0.21, h: 0.28, d: 0.075, label: '250 g' },
    besar: { w: 0.25, h: 0.33, d: 0.09, label: '300 g' }
  };
  const amplangLabelCache = {};

  function amplangLabelTexture(THREE, weight) {
    if (amplangLabelCache[weight]) return amplangLabelCache[weight];
    const W = 256, H = 400;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f2e43a';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.fillStyle = '#141414';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fit = (txt, font, size, maxW, y) => {
      let s = size;
      ctx.font = font.replace('#', s);
      while (s > 8 && ctx.measureText(txt).width > maxW) { s--; ctx.font = font.replace('#', s); }
      ctx.fillText(txt, W / 2, y);
    };
    fit('Makanan Ringan Amplang Ikan', 'bold #px Georgia,serif', 18, W - 24, 34);
    fit('Oleh - Oleh Khas Ketapang', 'italic #px Georgia,serif', 17, W - 30, 70);
    fit('Amplang', 'italic bold #px Georgia,serif', 40, W - 40, 118);
    fit('BERDIKARI', 'bold #px Georgia,serif', 52, W - 22, 170);
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 198, W - 68, 30);
    fit('Tanpa Bahan Pengawet', '#px system-ui,sans-serif', 17, W - 80, 213);
    fit('P-IRT No: 2.02.6106.01.0027.27', '#px system-ui,sans-serif', 14, W - 30, 248);
    ctx.fillStyle = '#141414';
    roundRect(ctx, W / 2 - 62, 272, 124, 50, 10);
    ctx.fill();
    ctx.fillStyle = '#f2e43a';
    fit(weight, 'bold #px system-ui,sans-serif', 32, 110, 298);
    ctx.fillStyle = '#141414';
    fit('Ikan Tenggiri · Tepung · Telur · Bumbu', '#px system-ui,sans-serif', 12, W - 26, 350);
    fit('Sukaharja, Ketapang – Kalimantan Barat', '#px system-ui,sans-serif', 12, W - 26, 372);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return (amplangLabelCache[weight] = tex);
  }

  // Ketebalan kantong menggembung di tengah dan menipis di tepi
  function bagBulge(xn, yn) {
    const f = Math.max(0, (1 - xn * xn) * (1 - Math.pow(Math.min(1, Math.abs(yn)), 3)));
    return 0.12 + 0.88 * Math.sqrt(f);
  }

  let amplangShared = null;
  function amplangMats(THREE) {
    if (amplangShared) return amplangShared;
    amplangShared = {
      pieceGeo: (() => {
        // Bola yang ditarik ke arah kubus = kotak membulat halus (bentuk khas butir amplang)
        const gg = new THREE.SphereGeometry(1, 12, 9);
        const p = gg.attributes.position, v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          const m = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) || 1;
          v.lerp(v.clone().divideScalar(m).multiplyScalar(0.92), 0.42);
          p.setXYZ(i, v.x, v.y, v.z);
        }
        gg.computeVertexNormals();
        return gg;
      })(),
      piece: new THREE.MeshLambertMaterial({ color: 0xffffff }),
      plastic: new THREE.MeshPhongMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.2, shininess: 120, specular: 0xffffff, depthWrite: false }),
      seal: new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, shininess: 80, depthWrite: false }),
      colors: [0xead7a7, 0xe1c78f, 0xf1e3bf, 0xd8bb7f].map(c => new THREE.Color(c))
    };
    return amplangShared;
  }

  // Butiran amplang (InstancedMesh) dalam ruang w x h, ketebalan mengikuti fungsi zMax(x, y)
  function amplangPieces(THREE, pts, seed) {
    const S = amplangMats(THREE);
    const im = new THREE.InstancedMesh(S.pieceGeo, S.piece, pts.length);
    const o = new THREE.Object3D();
    let sd = seed || 7;
    const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    pts.forEach((p, i) => {
      o.position.set(p[0] + (rnd() - 0.5) * 0.006, p[1] + (rnd() - 0.5) * 0.006, p[2]);
      o.rotation.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3);
      const r = p[3];
      o.scale.set(r * (0.95 + rnd() * 0.3), r * (0.75 + rnd() * 0.2), r * (0.85 + rnd() * 0.25));
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      if (im.setColorAt) im.setColorAt(i, S.colors[Math.floor(rnd() * S.colors.length)]);
    });
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = true;
    return im;
  }

  /** Kantong amplang berdiri; origin di dasar tengah, muka label menghadap +z. */
  function buildAmplangBag(THREE, ukuran, seed) {
    const sz = AMPLANG_SIZE[ukuran] || AMPLANG_SIZE.sedang;
    const { w, h, d } = sz;
    const S = amplangMats(THREE);
    const g = new THREE.Group();
    g.name = 'kantong-amplang-' + (ukuran || 'sedang');

    // Isi: dua lapis butiran (depan & belakang) mengikuti gembung kantong
    const pts = [], r = 0.0155, step = 0.029;
    const cols = Math.max(3, Math.round((w * 0.86) / step)), rows = Math.max(3, Math.round((h * 0.8) / step));
    for (let iy = 0; iy < rows; iy++) {
      for (let ix = 0; ix < cols; ix++) {
        const x = (ix - (cols - 1) / 2) * step + (iy % 2 ? step * 0.35 : 0);
        if (Math.abs(x) > w * 0.44) continue;
        const y = 0.022 + iy * step;
        const zm = d / 2 * bagBulge(x / (w / 2), (y - h / 2) / (h / 2));
        const zl = Math.max(0, zm - r * 1.05);
        pts.push([x, y, zl, r]);
        pts.push([x, y, -zl, r]);
        if (zl > r * 2.2) pts.push([x * 0.9, y + step * 0.4, 0, r]);
      }
    }
    g.add(amplangPieces(THREE, pts, seed));

    // Plastik bening menggembung
    const geo = new THREE.BoxGeometry(w, h, d, 8, 10, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      pos.setZ(i, Math.sign(z) * d / 2 * bagBulge(pos.getX(i) / (w / 2), pos.getY(i) / (h / 2)));
    }
    geo.translate(0, h / 2, 0);
    geo.computeVertexNormals();
    const bag = new THREE.Mesh(geo, S.plastic);
    bag.renderOrder = 2;
    g.add(bag);

    // Segel atas & bawah
    const sealT = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, h * 0.07, 0.006), S.seal);
    sealT.position.set(0, h * 0.965, 0);
    sealT.renderOrder = 3;
    g.add(sealT);
    const sealB = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, h * 0.035, 0.006), S.seal);
    sealB.position.set(0, h * 0.0175, 0);
    sealB.renderOrder = 3;
    g.add(sealB);

    // Label kuning Amplang Berdikari
    const lw = w * 0.56, lh = lw * 400 / 256;
    const tex = amplangLabelTexture(THREE, sz.label);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(lw, Math.min(lh, h * 0.7)),
      new THREE.MeshLambertMaterial({ map: tex, emissive: 0x3a3a3a, emissiveMap: tex }));
    label.position.set(0, h * 0.47, d / 2 + 0.002);
    label.renderOrder = 4;
    g.add(label);
    g.userData.size = sz;
    return g;
  }

  /** Nampan rotan berisi butiran amplang lepas (contoh rasa). */
  function buildAmplangTray(THREE) {
    const g = new THREE.Group();
    const rattan = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.04, 16), new THREE.MeshLambertMaterial({ color: 0xb48a4e }));
    rattan.position.y = 0.02;
    rattan.castShadow = true;
    g.add(rattan);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.01, 6, 20), new THREE.MeshLambertMaterial({ color: 0x8a6232 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.04;
    g.add(rim);
    const pts = [];
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399, rr = 0.025 * Math.sqrt(i + 0.5);
      if (rr > 0.14) continue;
      pts.push([Math.cos(a) * rr, 0.052 + (0.14 - rr) * 0.25, Math.sin(a) * rr, 0.016]);
    }
    g.add(amplangPieces(THREE, pts, 31));
    return g;
  }

  /* ---------------- Aset 3D produk DDSHOP (sambal, lempok, minyak urut) ---------------- */
  const labelCache = {};
  function canvasLabel(THREE, key, W, H, draw) {
    if (labelCache[key]) return labelCache[key];
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fit = (txt, font, size, maxW, x, y) => {
      let s = size;
      ctx.font = font.replace('#', s);
      while (s > 8 && ctx.measureText(txt).width > maxW) { s--; ctx.font = font.replace('#', s); }
      ctx.fillText(txt, x, y);
    };
    draw(ctx, W, H, fit);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return (labelCache[key] = tex);
  }

  // Label melingkar toples Sambal Ale-Ale DDSHOP (cokelat tua + kuning, gambar piring sambal)
  function sambalLabelTexture(THREE) {
    return canvasLabel(THREE, 'sambal', 512, 160, (ctx, W, H, fit) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#3a2414'); g.addColorStop(0.55, '#c9a227'); g.addColorStop(1, '#f2d84a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (const cx of [W * 0.25, W * 0.75]) {
        ctx.fillStyle = '#5a1e0e'; ctx.fillRect(cx - 110, 18, 220, 34);
        ctx.fillStyle = '#ffffff'; fit('SAMBAL ALE-ALE', 'bold italic #px Georgia,serif', 26, 210, cx, 36);
        ctx.fillStyle = '#f7f1e4'; ctx.beginPath(); ctx.arc(cx, 96, 34, 0, 7); ctx.fill();
        ctx.fillStyle = '#6b2a12'; ctx.beginPath(); ctx.arc(cx, 96, 24, 0, 7); ctx.fill();
        ctx.fillStyle = '#a8401c';
        for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 6 + (i % 3) * 5; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, 96 + Math.sin(a) * r, 3, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#b3261e'; ctx.fillRect(cx - 110, 136, 220, 16);
        ctx.fillStyle = '#fff'; fit('OLEH-OLEH KHAS KETAPANG · DDSHOP', 'bold #px system-ui,sans-serif', 12, 210, cx, 144);
      }
    });
  }

  // Stiker bulat Lempok Durian (hitam, gambar durian, tulisan kuning)
  function lempokLabelTexture(THREE) {
    return canvasLabel(THREE, 'lempok', 128, 128, (ctx, W, H, fit) => {
      ctx.fillStyle = '#17110d'; ctx.beginPath(); ctx.arc(64, 64, 63, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(64, 64, 50, 0, 7); ctx.fill();
      ctx.fillStyle = '#4f8a2b'; ctx.beginPath(); ctx.ellipse(56, 78, 22, 16, -0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#2f5e17';
      for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(42 + (i % 5) * 7, 70 + Math.floor(i / 5) * 9, 2.2, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#f6e58a'; ctx.beginPath(); ctx.ellipse(80, 84, 16, 10, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#17110d'; fit('LEMPOK DURIAN', 'bold italic #px Georgia,serif', 17, 96, 64, 44);
      fit('DDSHOP', 'bold #px system-ui,sans-serif', 11, 60, 64, 26);
    });
  }

  // Label botol Minyak Urut (kuning atas, putih bawah)
  function minyakLabelTexture(THREE) {
    return canvasLabel(THREE, 'minyak', 512, 192, (ctx, W, H, fit) => {
      ctx.fillStyle = '#f2c21c'; ctx.fillRect(0, 0, W, H * 0.62);
      ctx.fillStyle = '#fbfaf4'; ctx.fillRect(0, H * 0.62, W, H * 0.38);
      for (const cx of [W * 0.25, W * 0.75]) {
        ctx.fillStyle = '#b3261e';
        fit('MINYAK URUT', 'bold italic #px Georgia,serif', 34, 230, cx, 30);
        ctx.fillStyle = '#17110d';
        fit('KHAS KALIMANTAN', 'bold #px Georgia,serif', 18, 200, cx, 60);
        ctx.fillStyle = '#b3261e';
        fit('BAWANG DAYAK', 'bold italic #px Georgia,serif', 30, 230, cx, 90);
        ctx.fillStyle = '#9a1f1f'; ctx.beginPath(); ctx.ellipse(cx - 60, 104, 12, 7, 0.4, 0, 7); ctx.fill();
        ctx.fillStyle = '#4f8a2b'; ctx.fillRect(cx + 50, 96, 4, 18);
        ctx.fillStyle = '#17110d';
        fit('Sakit pinggang · rematik · keseleo · pegal', '#px system-ui,sans-serif', 14, 230, cx, 138);
        fit('Gosokkan pada bagian yang sakit', 'bold #px system-ui,sans-serif', 14, 230, cx, 164);
      }
    });
  }

  let ddShared = null;
  function ddMats(THREE) {
    if (ddShared) return ddShared;
    const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
    const sl = sambalLabelTexture(THREE), ml = minyakLabelTexture(THREE), ll = lempokLabelTexture(THREE);
    ddShared = {
      glass: new THREE.MeshPhongMaterial({ color: 0xf6fbff, transparent: true, opacity: 0.28, shininess: 140, specular: 0xffffff, depthWrite: false }),
      wrap: new THREE.MeshPhongMaterial({ color: 0xfff6e6, transparent: true, opacity: 0.1, shininess: 130, specular: 0xffffff, depthWrite: false }),
      goldLid: new THREE.MeshPhongMaterial({ color: 0xb59a4a, shininess: 70, specular: 0x665522 }),
      redCap: new THREE.MeshPhongMaterial({ color: 0xc0182a, shininess: 60, specular: 0x552222 }),
      sambal: lam(0x6b2a12),
      oil: new THREE.MeshPhongMaterial({ color: 0xc83a1c, transparent: true, opacity: 0.82, shininess: 90, emissive: 0x3a0800 }),
      lempok: lam(0x6a3814),
      lempokDark: lam(0x55290d),
      wicker: lam(0x6b4125),
      wickerDark: lam(0x4a2a15),
      sambalLabel: new THREE.MeshLambertMaterial({ map: sl, emissive: 0x333333, emissiveMap: sl }),
      minyakLabel: new THREE.MeshLambertMaterial({ map: ml, emissive: 0x333333, emissiveMap: ml }),
      lempokLabel: new THREE.MeshLambertMaterial({ map: ll, emissive: 0x333333, emissiveMap: ll, transparent: true }),
      jarGeo: (() => {
        // Toples plastik: badan lurus dengan bahu membulat menuju leher ulir
        const pts = [[0, 0], [0.036, 0], [0.04, 0.006], [0.04, 0.074], [0.036, 0.084], [0.031, 0.088], [0.031, 0.094]]
          .map(p => new THREE.Vector2(p[0], p[1]));
        return new THREE.LatheGeometry(pts, 20);
      })(),
      bottleGeo: (() => {
        // Botol kaca minyak urut: badan silinder, bahu landai, leher pendek
        const pts = [[0, 0], [0.026, 0], [0.029, 0.005], [0.029, 0.085], [0.024, 0.104], [0.014, 0.116], [0.012, 0.13]]
          .map(p => new THREE.Vector2(p[0], p[1]));
        return new THREE.LatheGeometry(pts, 18);
      })()
    };
    return ddShared;
  }

  /** Toples Sambal Ale-Ale; origin di dasar, label menghadap +z. */
  function buildSambalJar(THREE) {
    const S = ddMats(THREE), g = new THREE.Group();
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.035, 0.07, 18), S.sambal);
    fill.position.y = 0.037;
    g.add(fill);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.0405, 0.06, 24, 1, true, -Math.PI / 2, Math.PI * 2), S.sambalLabel);
    label.position.y = 0.042;
    g.add(label);
    const jar = new THREE.Mesh(S.jarGeo, S.glass);
    jar.renderOrder = 2;
    g.add(jar);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.022, 20), S.goldLid);
    lid.position.y = 0.104;
    lid.castShadow = true;
    g.add(lid);
    g.userData.h = 0.115;
    return g;
  }

  /** Piramida toples sambal (3-2-1) di atas alas kayu kecil. */
  function buildSambalDisplay(THREE) {
    const g = new THREE.Group();
    const step = 0.086;
    [3, 2, 1].forEach((n, row) => {
      for (let i = 0; i < n; i++) {
        const j = buildSambalJar(THREE);
        j.position.set((i - (n - 1) / 2) * step, row * 0.116, -row * 0.012);
        j.rotation.y = (i - 1) * 0.08;
        g.add(j);
      }
    });
    // dua toples di depan piramida (dagangan siap ambil)
    [-1, 1].forEach(s => {
      const j = buildSambalJar(THREE);
      j.position.set(s * 0.19, 0, 0.09);
      j.rotation.y = -s * 0.3;
      g.add(j);
    });
    return g;
  }

  /** Batang lempok durian dalam plastik bening + stiker bulat; berbaring sepanjang sumbu z. */
  function buildLempokBar(THREE, seed) {
    const S = ddMats(THREE), g = new THREE.Group();
    const L = 0.25, W = 0.055, H = 0.04;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W, H, L, 1, 1, 6), (seed % 2) ? S.lempok : S.lempokDark);
    // permukaan sedikit bergelombang agar tampak seperti dodol yang dipadatkan
    const p = bar.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i), y = p.getY(i);
      if (y > 0) p.setY(i, y + Math.sin(z * 40 + seed) * 0.003);
    }
    bar.geometry.computeVertexNormals();
    bar.position.y = H / 2;
    bar.castShadow = true;
    g.add(bar);
    const wrap = new THREE.Mesh(new THREE.BoxGeometry(W + 0.008, H + 0.006, L + 0.03), S.wrap);
    wrap.position.y = H / 2;
    wrap.renderOrder = 2;
    g.add(wrap);
    const st = new THREE.Mesh(new THREE.CircleGeometry(0.024, 20), S.lempokLabel);
    st.rotation.x = -Math.PI / 2;
    st.position.set(0, H + 0.0045, 0.02);
    st.renderOrder = 3;
    g.add(st);
    return g;
  }

  /** Keranjang rotan bulat berisi 4 batang lempok (seperti foto produk) + 2 batang berdiri. */
  function buildLempokDisplay(THREE) {
    const S = ddMats(THREE), g = new THREE.Group();
    const R = 0.18;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.8, 0.07, 24, 1, true), S.wicker);
    base.material = base.material.clone();
    base.material.side = THREE.DoubleSide;
    base.position.y = 0.035;
    g.add(base);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R * 0.8, 24), S.wickerDark);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.004;
    g.add(floor);
    for (let k = 0; k < 3; k++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R * (0.82 + k * 0.085), 0.006, 5, 28), k === 2 ? S.wicker : S.wickerDark);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.01 + k * 0.03;
      g.add(ring);
    }
    for (let i = 0; i < 4; i++) {
      const b = buildLempokBar(THREE, i);
      b.position.set((i - 1.5) * 0.06, 0.012, 0);
      b.scale.z = 0.86;
      b.rotation.x = -0.05;
      g.add(b);
    }
    // Keranjang dimiringkan ke arah pengunjung (seperti foto produk) di atas penyangga kayu
    const tilt = new THREE.Group();
    while (g.children.length) tilt.add(g.children[0]);
    tilt.rotation.x = 0.42;
    tilt.position.set(0, R * Math.sin(0.42) + 0.02, 0);
    g.add(tilt);
    const prop = new THREE.Mesh(new THREE.BoxGeometry(0.3, R * Math.sin(0.42) * 1.6, 0.05), new THREE.MeshLambertMaterial({ color: 0x5a3520 }));
    prop.position.set(0, R * Math.sin(0.42) * 0.8, -R * 0.75);
    prop.castShadow = true;
    g.add(prop);
    return g;
  }

  /** Botol minyak urut bawang dayak (minyak merah, tutup merah). */
  function buildMinyakBottle(THREE) {
    const S = ddMats(THREE), g = new THREE.Group();
    const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.098, 16), S.oil);
    oil.position.y = 0.052;
    g.add(oil);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0295, 0.0295, 0.07, 22, 1, true, -Math.PI / 2, Math.PI * 2), S.minyakLabel);
    label.position.y = 0.044;
    g.add(label);
    const glass = new THREE.Mesh(S.bottleGeo, S.glass);
    glass.renderOrder = 2;
    g.add(glass);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0155, 0.026, 14), S.redCap);
    cap.position.y = 0.141;
    cap.castShadow = true;
    g.add(cap);
    return g;
  }

  /** Dua baris botol minyak urut di atas nampan kayu kecil. */
  function buildMinyakDisplay(THREE) {
    const g = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.17), new THREE.MeshLambertMaterial({ color: 0x7a4a26 }));
    tray.position.y = 0.01;
    tray.castShadow = true;
    g.add(tray);
    for (let r = 0; r < 2; r++) {
      const n = r ? 3 : 4;
      for (let i = 0; i < n; i++) {
        const b = buildMinyakBottle(THREE);
        b.position.set((i - (n - 1) / 2) * 0.074, 0.02, r ? -0.045 : 0.035);
        b.rotation.y = (i - 1.5) * 0.06;
        g.add(b);
      }
    }
    return g;
  }

  /* ---------------- Aset 3D Amplang Obic: kantong bening berlabel oranye & mangkuk rotan ---------------- */
  // Cetakan sablon pada plastik bening (bagian tanpa warna tetap tembus pandang)
  function obicPrintTexture(THREE) {
    return canvasLabel(THREE, 'obic-print', 512, 720, (x, W, H, fit) => {
      const OR = '#e14a0c', DK = '#1b1410';
      x.clearRect(0, 0, W, H);
      // Pita atas: kotak pilihan rasa
      x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(12, 40, W - 24, 62);
      x.fillStyle = DK; x.textAlign = 'left';
      const rasa = [['ORIGINAL', 'BAWANG GORENG', 'KEJU'], ['PEDAS', 'UDANG EBI', 'IKAN BELIDA']];
      rasa.forEach((row, r) => row.forEach((t, c) => {
        const cx = 24 + c * 160, cy = 58 + r * 28;
        x.strokeStyle = DK; x.lineWidth = 2; x.strokeRect(cx, cy - 8, 14, 14);
        if (r === 0 && c === 0) { x.beginPath(); x.moveTo(cx + 2, cy); x.lineTo(cx + 6, cy + 5); x.lineTo(cx + 14, cy - 10); x.stroke(); }
        x.font = 'bold 17px Arial,sans-serif'; x.fillText(t, cx + 20, cy);
      }));
      x.textAlign = 'center';
      // Panel oranye atas dengan tepi bawah melengkung
      x.fillStyle = OR;
      x.beginPath(); x.moveTo(0, 112); x.lineTo(W, 112); x.lineTo(W, 210);
      x.quadraticCurveTo(W * 0.55, 330, 0, 250); x.closePath(); x.fill();
      // Logo oval "Obic"
      x.save(); x.translate(W - 112, 176); x.scale(1.45, 1);
      x.fillStyle = '#e8c27a'; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill();
      x.fillStyle = '#5a1c12'; x.beginPath(); x.arc(0, 0, 41, 0, 7); x.fill();
      x.restore();
      x.fillStyle = '#f4dfb4'; x.font = 'italic bold 50px Georgia,serif'; x.fillText('Obic', W - 112, 180);
      // Tulisan "Amplang" & huruf besar "Obic" di jendela bening
      x.fillStyle = DK;
      x.save(); x.translate(W * 0.55, 300); x.rotate(-0.08);
      x.font = 'italic bold 66px Georgia,"Times New Roman",serif'; x.fillText('Amplang', 0, 0); x.restore();
      x.font = 'bold 190px Georgia,"Times New Roman",serif';
      x.lineWidth = 7; x.strokeStyle = 'rgba(255,250,235,.9)';
      x.strokeText('Obic', W / 2 + 6, 420); x.fillText('Obic', W / 2 + 6, 420);
      // Panel oranye bawah
      x.fillStyle = OR;
      x.beginPath(); x.moveTo(0, 470); x.quadraticCurveTo(W * 0.45, 520, W, 440); x.lineTo(W, 670); x.lineTo(0, 670); x.closePath(); x.fill();
      x.fillStyle = DK; x.font = 'bold 22px Arial,sans-serif'; x.fillText('OLEH-OLEH khas KETAPANG', W / 2 + 10, 510);
      // Kotak barcode di kiri bawah
      x.fillStyle = '#fff8ec'; x.fillRect(26, 560, 150, 90);
      x.fillStyle = DK;
      for (let i = 0, bx = 38; bx < 164; i++) { const bw = 1 + ((i * 7) % 4); x.fillRect(bx, 572, bw, 50); bx += bw + 2; }
      x.font = '12px Arial,sans-serif'; x.fillText('Amplang Obic', 101, 636);
      // Alamat produsen di kanan bawah
      x.textAlign = 'right'; x.font = 'bold 15px Arial,sans-serif';
      ['Diproduksi oleh:', 'Obic Group', 'Jl. Dr. Wahidin', 'Sudirohusodo No. 46', 'Kauman, Ketapang', 'KALIMANTAN BARAT'].forEach((t, i) => x.fillText(t, W - 26, 566 + i * 18));
    });
  }

  /** Kantong bening Amplang Obic berdiri; origin di dasar tengah, sablon menghadap +z. */
  function buildObicBag(THREE, w, h, d, seed) {
    const S = amplangMats(THREE);
    const g = new THREE.Group();
    g.name = 'kantong-amplang-obic';
    const pts = [], r = 0.0165, step = 0.031;
    const cols = Math.max(3, Math.round((w * 0.86) / step)), rows = Math.max(3, Math.round((h * 0.86) / step));
    for (let iy = 0; iy < rows; iy++) {
      for (let ix = 0; ix < cols; ix++) {
        const px = (ix - (cols - 1) / 2) * step + (iy % 2 ? step * 0.35 : 0);
        if (Math.abs(px) > w * 0.44) continue;
        const py = 0.024 + iy * step;
        const zm = d / 2 * bagBulge(px / (w / 2), (py - h / 2) / (h / 2));
        const zl = Math.max(0, zm - r * 1.05);
        pts.push([px, py, zl, r], [px, py, -zl, r]);
        if (zl > r * 2.2) pts.push([px * 0.9, py + step * 0.4, 0, r]);
      }
    }
    g.add(amplangPieces(THREE, pts, seed));
    // Plastik bening menggembung + sablon mengikuti lengkung kantong
    const bulged = (gw, gh, sx, sy, front) => {
      const geo = new THREE.PlaneGeometry(gw, gh, 10, 14);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const z = d / 2 * bagBulge(p.getX(i) / (w / 2), (p.getY(i) + gh / 2 - h / 2) / (h / 2)) + 0.0025;
        p.setZ(i, front ? z : -z);
      }
      geo.translate(0, gh / 2, 0);
      geo.computeVertexNormals();
      return geo;
    };
    const geo = new THREE.BoxGeometry(w, h, d, 8, 10, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      pos.setZ(i, Math.sign(z) * d / 2 * bagBulge(pos.getX(i) / (w / 2), pos.getY(i) / (h / 2)));
    }
    geo.translate(0, h / 2, 0);
    geo.computeVertexNormals();
    const bag = new THREE.Mesh(geo, S.plastic);
    bag.renderOrder = 2;
    g.add(bag);
    const tex = obicPrintTexture(THREE);
    const printMat = new THREE.MeshLambertMaterial({ map: tex, emissive: 0x262626, emissiveMap: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
    const front = new THREE.Mesh(bulged(w * 0.99, h * 0.99, 1, 1, true), printMat);
    front.position.y = h * 0.005;
    front.renderOrder = 4;
    g.add(front);
    // Sisi belakang: panel oranye polos
    const backMat = new THREE.MeshLambertMaterial({ color: 0xd9470c, side: THREE.DoubleSide });
    const back = new THREE.Mesh(bulged(w * 0.99, h * 0.55, 1, 1, false), backMat);
    back.position.y = h * 0.1;
    g.add(back);
    // Segel atas & bawah
    [[h * 0.965, h * 0.07], [h * 0.0175, h * 0.035]].forEach(([y, sh]) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, sh, 0.006), S.seal);
      s.position.set(0, y, 0);
      s.renderOrder = 3;
      g.add(s);
    });
    return g;
  }

  // Kantong besar 500 g berdiri + kantong kecil di depannya
  function buildObicBagDisplay(THREE) {
    const g = new THREE.Group();
    const big = buildObicBag(THREE, 0.24, 0.34, 0.09, 71);
    big.position.set(0.04, 0, -0.03);
    big.rotation.set(-0.06, -0.12, 0);
    g.add(big);
    const small = buildObicBag(THREE, 0.15, 0.21, 0.06, 83);
    small.position.set(-0.13, 0, 0.07);
    small.rotation.set(-0.04, 0.3, 0);
    g.add(small);
    return g;
  }

  // Kemasan jumbo: dua kantong rebah bertumpuk + satu kantong besar berdiri di belakang
  function buildObicStackDisplay(THREE) {
    const g = new THREE.Group();
    const stand = buildObicBag(THREE, 0.27, 0.38, 0.1, 97);
    stand.position.set(0.1, 0, -0.12);
    stand.rotation.set(-0.05, -0.1, 0);
    g.add(stand);
    [[0, -0.11, 0.1, 0.12], [1, -0.13, 0.09, -0.05]].forEach(([j, xo, zo, ry]) => {
      const b = buildObicBag(THREE, 0.2, 0.28, 0.07, 101 + j * 9);
      b.rotation.order = 'YXZ';
      b.rotation.set(-Math.PI / 2 + 0.04, ry, 0);
      b.position.set(xo, 0.03 + j * 0.06, zo);
      g.add(b);
    });
    return g;
  }

  // Mangkuk rotan di atas penyangga kayu, alas karung goni, dua batang kayu manis (seperti foto produk)
  function buildObicBasket(THREE) {
    const g = new THREE.Group();
    const S = amplangMats(THREE);
    const burlap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.28),
      new THREE.MeshLambertMaterial({ map: weaveTexture(THREE, '#cbb68c', '#b9a378', 6, 5) }));
    burlap.position.y = 0.003;
    burlap.rotation.y = 0.08;
    burlap.receiveShadow = true;
    g.add(burlap);
    // Mangkuk rotan (lathe terbuka)
    const prof = [[0.075, 0], [0.098, 0.012], [0.115, 0.04], [0.124, 0.075], [0.127, 0.088]].map(p => new THREE.Vector2(p[0], p[1]));
    const rattanMat = new THREE.MeshLambertMaterial({ map: weaveTexture(THREE, '#b8833f', '#8a5a26', 5, 1), side: THREE.DoubleSide });
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), rattanMat);
    const BY = 0.03;
    bowl.position.y = BY;
    bowl.castShadow = true;
    g.add(bowl);
    const base = new THREE.Mesh(new THREE.CircleGeometry(0.075, 18), rattanMat);
    base.rotation.x = -Math.PI / 2;
    base.position.y = BY + 0.001;
    g.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.127, 0.008, 6, 26), new THREE.MeshLambertMaterial({ color: 0x8a5a26 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = BY + 0.088;
    g.add(rim);
    // Penyangga kayu merah tua di kiri & kanan
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(0.05, 0); sh.lineTo(0.05, 0.018);
    sh.quadraticCurveTo(0.018, 0.03, 0.022, 0.07);
    sh.quadraticCurveTo(0.03, 0.1, 0.018, 0.13);
    sh.lineTo(0, 0.13); sh.closePath();
    const sGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.024, bevelEnabled: false });
    sGeo.translate(0, 0, -0.012);
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x4f1a12 });
    [-1, 1].forEach(s => {
      const m = new THREE.Mesh(sGeo, woodMat);
      m.scale.x = s;
      m.position.set(s * 0.128, 0.006, 0);
      m.castShadow = true;
      g.add(m);
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.024), woodMat);
    bar.position.set(0, 0.016, 0);
    g.add(bar);
    // Gundukan amplang bulat
    const pts = [];
    for (let i = 0; i < 70; i++) {
      const a = i * 2.399, rr = 0.0135 * Math.sqrt(i + 0.5);
      if (rr > 0.112) continue;
      const top = BY + 0.07 + (1 - Math.pow(rr / 0.118, 2)) * 0.06;
      pts.push([Math.cos(a) * rr, top, Math.sin(a) * rr, 0.019]);
      if (rr < 0.08) pts.push([Math.cos(a + 1) * rr * 0.8, top - 0.03, Math.sin(a + 1) * rr * 0.8, 0.019]);
    }
    const heap = amplangPieces(THREE, pts, 47);
    g.add(heap);
    // Kayu manis
    const cinMat = new THREE.MeshLambertMaterial({ color: 0x7a3b1a });
    [[0.03, 0.12, 0.12], [0.06, 0.1, -0.06]].forEach(([xo, zo, ry]) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 8), cinMat);
      c.rotation.set(0, ry, Math.PI / 2);
      c.position.set(xo, 0.015, zo);
      c.castShadow = true;
      g.add(c);
    });
    return g;
  }

  const ASET3D = { sambal: buildSambalDisplay, lempok: buildLempokDisplay, 'minyak-urut': buildMinyakDisplay, 'obic-kantong': buildObicBagDisplay, 'obic-keranjang': buildObicBasket, 'obic-tumpukan': buildObicStackDisplay };

  /* ---------------- Dekor lapak tanpa meja: Alor Galeri (tenun, anyaman, baju manik) ---------------- */
  function texCanvas(THREE, W, H, draw, rx, ry) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    draw(c.getContext('2d'), W, H);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    if (rx || ry) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); }
    return t;
  }

  // Kain tenun ikat: strip vertikal dengan motif kait & belah ketupat, rumbai di ujung bawah
  function ikatTexture(THREE, bg, fg, ac) {
    return texCanvas(THREE, 64, 512, (x, W, H) => {
      const FR = 34;
      x.fillStyle = bg; x.fillRect(0, 0, W, H - FR);
      x.fillStyle = ac; x.fillRect(0, 0, 5, H - FR); x.fillRect(W - 5, 0, 5, H - FR);
      x.fillStyle = fg;
      x.fillRect(8, 0, 2, H - FR); x.fillRect(W - 10, 0, 2, H - FR);
      for (let y = 26; y < H - FR - 20; y += 52) {
        x.beginPath(); x.moveTo(32, y - 22); x.lineTo(52, y); x.lineTo(32, y + 22); x.lineTo(12, y); x.closePath(); x.fill();
        x.fillStyle = bg; x.beginPath(); x.moveTo(32, y - 13); x.lineTo(43, y); x.lineTo(32, y + 13); x.lineTo(21, y); x.closePath(); x.fill();
        x.fillStyle = ac; x.fillRect(29, y - 3, 6, 6);
        x.fillStyle = fg;
        // kait kecil di antara belah ketupat
        x.fillRect(14, y + 24, 12, 3); x.fillRect(14, y + 18, 3, 8); x.fillRect(38, y + 24, 12, 3); x.fillRect(47, y + 18, 3, 8);
      }
      x.fillStyle = shade(bg, 0.7); x.fillRect(0, H - FR - 6, W, 6);
      x.strokeStyle = bg; x.lineWidth = 2;
      for (let i = 3; i < W; i += 5) { x.beginPath(); x.moveTo(i, H - FR); x.lineTo(i + (i % 3) - 1, H - 2); x.stroke(); }
    });
  }

  // Anyaman rotan/bambu: kepang diagonal dengan pita gelap
  function weaveTexture(THREE, base, dark, rx, ry) {
    return texCanvas(THREE, 128, 128, (x, W, H) => {
      x.fillStyle = base; x.fillRect(0, 0, W, H);
      for (let j = 0; j < 16; j++) {
        for (let i = 0; i < 16; i++) {
          const v = (i + j) % 2;
          x.fillStyle = v ? shade(base, 0.82) : shade(base, 1.06);
          x.fillRect(i * 8, j * 8, 8, 8);
          x.fillStyle = 'rgba(60,35,10,.35)';
          if (v) x.fillRect(i * 8, j * 8 + 3, 8, 1); else x.fillRect(i * 8 + 3, j * 8, 1, 8);
        }
      }
      x.fillStyle = dark; x.fillRect(0, 40, W, 10); x.fillRect(0, 88, W, 6);
    }, rx, ry);
  }

  // Bubu bambu: bilah vertikal berjarak (celah transparan) + ikatan rotan melingkar
  function bubuTexture(THREE) {
    return texCanvas(THREE, 256, 256, (x, W, H) => {
      x.clearRect(0, 0, W, H);
      for (let i = 0; i < 24; i++) {
        const cx = i * W / 24;
        const g = x.createLinearGradient(cx, 0, cx + 7, 0);
        g.addColorStop(0, '#b88a4a'); g.addColorStop(0.5, '#e2c48a'); g.addColorStop(1, '#a87a3c');
        x.fillStyle = g; x.fillRect(cx, 0, 7, H);
      }
      x.fillStyle = '#7a5226';
      for (let y = 14; y < H; y += 42) x.fillRect(0, y, W, 4);
    }, 3, 3);
  }

  // Baju manik (rompi) & tabih: dasar kulit kayu jingga, tepi manik zig-zag kuning-merah-hitam, lingkaran merah
  function beadTexture(THREE, kind) {
    const W = 256, H = kind === 'tabih' ? 768 : 256;
    return texCanvas(THREE, W, H, (x) => {
      x.clearRect(0, 0, W, H);
      const shape = new Path2D();
      if (kind === 'tabih') {
        shape.moveTo(20, 0); shape.lineTo(W - 20, 0); shape.lineTo(W - 20, H - 70); shape.lineTo(W / 2, H - 4); shape.lineTo(20, H - 70); shape.closePath();
      } else {
        // rompi lebar: bahu datar, leher V, bawah agak membulat
        shape.moveTo(0, 30); shape.lineTo(84, 6); shape.lineTo(W / 2, 92); shape.lineTo(W - 84, 6); shape.lineTo(W, 30);
        shape.lineTo(W - 14, 196); shape.quadraticCurveTo(W / 2, 252, 14, 196); shape.closePath();
      }
      x.save(); x.clip(shape);
      x.fillStyle = '#c98a3e'; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(120,70,20,.18)';
      for (let i = 0; i < 400; i++) x.fillRect((i * 97) % W, (i * 57) % H, 3, 1);
      x.restore();
      // tepi manik
      x.save();
      x.lineJoin = 'round';
      [[22, '#17110d'], [16, '#f2c21c'], [9, '#b3261e'], [3, '#fbfaf4']].forEach(([lw, c]) => { x.strokeStyle = c; x.lineWidth = lw; x.stroke(shape); });
      x.restore();
      x.save(); x.clip(shape);
      x.fillStyle = '#17110d';
      const zig = (y0, y1, xx) => { for (let y = y0; y < y1; y += 14) { x.beginPath(); x.moveTo(xx - 6, y); x.lineTo(xx, y + 7); x.lineTo(xx - 6, y + 14); x.lineTo(xx - 3, y + 7); x.closePath(); x.fill(); } };
      // lingkaran-lingkaran merah berpusat kuning (motif manik bulat)
      const dot = (cx, cy, r) => {
        x.fillStyle = '#b3261e'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
        x.fillStyle = '#f2c21c'; x.beginPath(); x.arc(cx, cy, r * 0.55, 0, 7); x.fill();
        x.fillStyle = '#e5701c'; x.beginPath(); x.arc(cx, cy, r * 0.25, 0, 7); x.fill();
      };
      if (kind === 'tabih') {
        zig(30, H - 90, 46); zig(30, H - 90, W - 40);
        for (let y = 90; y < H - 110; y += 120) dot(W / 2, y, 30);
        x.strokeStyle = '#b3261e'; x.lineWidth = 5;
        for (let y = 150; y < H - 110; y += 120) { x.beginPath(); x.moveTo(70, y); x.quadraticCurveTo(W / 2, y - 26, W - 70, y); x.stroke(); }
      } else {
        // pita segitiga manik di sepanjang leher V
        for (let t = 0.1; t < 0.95; t += 0.12) {
          [[84, 6], [W - 84, 6]].forEach(([sx, sy]) => {
            const px = sx + (W / 2 - sx) * t, py = sy + (92 - sy) * t + 16;
            x.fillStyle = (Math.round(t * 10) % 2) ? '#f2c21c' : '#b3261e';
            x.beginPath(); x.moveTo(px - 6, py); x.lineTo(px + 6, py); x.lineTo(px, py + 11); x.closePath(); x.fill();
          });
        }
        // sulur merah melingkar dengan manik bulat di ujungnya
        x.strokeStyle = '#b3261e'; x.lineWidth = 4;
        [[46, 1], [W - 46, -1]].forEach(([sx, dir]) => {
          x.beginPath(); x.moveTo(sx, 70); x.bezierCurveTo(sx + dir * 30, 110, sx + dir * 10, 150, sx + dir * 44, 168); x.stroke();
          dot(sx + dir * 44, 168, 12);
          dot(sx + dir * 6, 118, 9);
        });
        // pita manik segitiga mendatar di bawah dada
        for (let px = 40; px < W - 40; px += 16) {
          x.fillStyle = (px / 16) % 2 ? '#f2c21c' : '#17110d';
          x.beginPath(); x.moveTo(px, 196); x.lineTo(px + 16, 196); x.lineTo(px + 8, 208); x.closePath(); x.fill();
        }
      }
      x.restore();
    });
  }

  // Kain latar batik Dayak (seperti kain motif Kalbar): dasar marun, sulur & bunga bintang krem,
  // jalinan pita lengkung membentuk belah ketupat dengan garis titik-titik. Ubin 512 px tanpa sambungan.
  function dayakClothTexture(THREE) {
    return texCanvas(THREE, 512, 512, (x, W, H) => {
      const BG = '#3f1012', BG2 = '#341012', CR = '#a8916c', DOT = '#3f1012';
      x.fillStyle = BG; x.fillRect(0, 0, W, H);
      // sulur samar di latar
      x.strokeStyle = BG2; x.lineWidth = 3;
      for (let i = 0; i < 14; i++) {
        const cx = (i * 173) % W, cy = (i * 97) % H;
        x.beginPath();
        for (let t = 0; t < 9; t += 0.25) { const r = 3 + t * 3; x.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); }
        x.stroke();
      }
      // gambar dengan salinan bergeser agar ubin menyambung di semua tepi
      const tiled = fn => { for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { x.save(); x.translate(ox, oy); fn(); x.restore(); } };
      const S = W / 2; // jarak simpul
      const nodes = [], mids = [];
      for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) nodes.push([i * S, j * S]);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) nodes.push([i * S + S / 2, j * S + S / 2]);
      for (let i = 0; i < 2; i++) for (let j = 0; j <= 2; j++) { mids.push([i * S + S / 2, j * S]); mids.push([j * S, i * S + S / 2]); }
      // pita lengkung (S-curve) antar simpul + titik-titik di tengah pita
      const band = (a, b, bend) => {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
        const c1 = [a[0] + dx * 0.25 - dy * bend, a[1] + dy * 0.25 + dx * bend], c2 = [mx + dx * 0.25 + dy * bend, my + dy * 0.25 - dx * bend];
        x.strokeStyle = CR; x.lineWidth = 15; x.lineCap = 'round';
        x.beginPath(); x.moveTo(a[0], a[1]); x.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], b[0], b[1]); x.stroke();
        x.fillStyle = DOT;
        for (let t = 0.12; t < 0.9; t += 0.045) {
          const u = 1 - t, px = u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0];
          const py = u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1];
          x.beginPath(); x.arc(px, py, 1.8, 0, 7); x.fill();
        }
      };
      const hook = (cx, cy, r, dir, rot) => {
        // sulur kait (aso) melingkar ke dalam
        x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(dir, 1);
        x.strokeStyle = CR; x.lineWidth = 6; x.lineCap = 'round';
        x.beginPath(); x.moveTo(0, 0);
        x.bezierCurveTo(r * 0.6, -r * 0.1, r * 1.1, -r * 0.6, r * 0.85, -r * 1.0);
        x.bezierCurveTo(r * 0.6, -r * 1.25, r * 0.3, -r * 0.95, r * 0.5, -r * 0.75);
        x.stroke();
        x.restore();
      };
      const star = (cx, cy) => {
        // bunga bintang: 4 kelopak panjang + 4 kelopak pendek, pusat bulat marun
        x.fillStyle = CR;
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4, L = k % 2 ? 34 : 58, w = k % 2 ? 9 : 13;
          x.save(); x.translate(cx, cy); x.rotate(a);
          x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(-w * 0.6, -L * 0.6, 0, -L); x.quadraticCurveTo(w * 0.6, -L * 0.6, w, 0); x.closePath(); x.fill();
          x.restore();
        }
        x.beginPath(); x.arc(cx, cy, 22, 0, 7); x.fill();
        x.fillStyle = BG; x.beginPath(); x.arc(cx, cy, 11, 0, 7); x.fill();
        for (const rot of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { hook(cx, cy, 44, 1, rot + 0.7); hook(cx, cy, 44, -1, rot - 0.7); }
      };
      const gem = (cx, cy) => {
        // belah ketupat kecil berbingkai titik-titik dengan empat sulur
        x.strokeStyle = CR; x.lineWidth = 4;
        x.beginPath(); x.moveTo(cx, cy - 22); x.lineTo(cx + 16, cy); x.lineTo(cx, cy + 22); x.lineTo(cx - 16, cy); x.closePath(); x.stroke();
        x.fillStyle = CR; x.beginPath(); x.moveTo(cx, cy - 8); x.lineTo(cx + 6, cy); x.lineTo(cx, cy + 8); x.lineTo(cx - 6, cy); x.closePath(); x.fill();
        for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; x.beginPath(); x.arc(cx + Math.cos(a) * 32, cy + Math.sin(a) * 38, 2, 0, 7); x.fill(); }
        hook(cx - 18, cy, 22, -1, 0); hook(cx + 18, cy, 22, 1, 0); hook(cx - 18, cy, 22, -1, Math.PI); hook(cx + 18, cy, 22, 1, Math.PI);
      };
      tiled(() => {
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
          const c = [i * S + S / 2, j * S + S / 2];
          [[i * S, j * S], [i * S + S, j * S], [i * S, j * S + S], [i * S + S, j * S + S]].forEach((p, k) => band(p, c, k % 3 ? 0.18 : -0.18));
        }
        nodes.forEach(([cx, cy]) => star(cx, cy));
        mids.forEach(([cx, cy]) => gem(cx, cy));
      });
    }, 2.6, 1.3);
  }

  // Papan nama gaya foto: kayu gelap, bingkai emas, huruf kuning tegak
  function alorSignTexture(THREE, title, sub, n) {
    return texCanvas(THREE, 1024, 280, (x, W, H) => {
      x.fillStyle = '#e3b341'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#c99a2a'; x.fillRect(8, 8, W - 16, H - 16);
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#3a1a10'); g.addColorStop(1, '#22100a');
      x.fillStyle = g; x.fillRect(18, 18, W - 36, H - 36);
      x.fillStyle = 'rgba(255,255,255,.03)';
      for (let y = 24; y < H - 24; y += 8) x.fillRect(18, y, W - 36, 2);
      // nomor booth di kiri
      const r = H * 0.3, cx = 30 + r, cy = H / 2;
      x.fillStyle = '#e3b341'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
      x.fillStyle = '#22100a'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = 'bold ' + Math.round(r * 1.15) + 'px Georgia,serif';
      x.fillText(String(n), cx, cy + r * 0.06);
      // judul & subjudul
      const x0 = cx + r + 30, x1 = W - 40, mid = (x0 + x1) / 2;
      x.fillStyle = '#f2c81e';
      let fs = Math.round(H * 0.46);
      const font = s => 'bold ' + s + 'px "Arial Narrow","Roboto Condensed","Helvetica Neue",Arial,sans-serif';
      x.font = font(fs);
      while (fs > 30 && x.measureText(title).width * 0.9 > x1 - x0) { fs -= 2; x.font = font(fs); }
      x.save(); x.translate(mid, H * 0.4); x.scale(0.9, 1.15); x.fillText(title, 0, 0); x.restore();
      x.font = 'bold ' + Math.round(H * 0.15) + 'px Arial,sans-serif';
      x.textAlign = 'right';
      x.fillText(sub, x1, H * 0.8);
    });
  }


  /* ---------------- Manekin busana manik Dayak (laki-laki & perempuan) ---------------- */
  const BEAD = { y: '#f2c21c', r: '#c8242c', g: '#2f9a4a', w: '#f4efe2', b: '#2a6fb8', o: '#e5701c', k: '#111111' };

  // butiran manik: titik gelap rapat di atas gambar agar tampak seperti sulaman manik
  function beadGrain(x, W, H, step) {
    x.fillStyle = 'rgba(0,0,0,.28)';
    for (let yy = 0; yy < H; yy += step) for (let xx = (yy / step) % 2 ? step / 2 : 0; xx < W; xx += step) x.fillRect(xx, yy, 1, 1);
  }
  // pita manik geometris (belah ketupat & segitiga berwarna)
  function beadBand(x, x0, y0, w, h) {
    x.fillStyle = BEAD.k; x.fillRect(x0, y0, w, h);
    const s = h / 4, cols = [BEAD.y, BEAD.r, BEAD.g, BEAD.w, BEAD.o, BEAD.b];
    for (let i = 0, cx = x0; cx < x0 + w; cx += h, i++) {
      x.fillStyle = cols[i % cols.length];
      x.beginPath(); x.moveTo(cx + h / 2, y0 + s * 0.5); x.lineTo(cx + h - s * 0.5, y0 + h / 2); x.lineTo(cx + h / 2, y0 + h - s * 0.5); x.lineTo(cx + s * 0.5, y0 + h / 2); x.closePath(); x.fill();
      x.fillStyle = cols[(i + 3) % cols.length];
      x.fillRect(cx + h / 2 - s * 0.4, y0 + h / 2 - s * 0.4, s * 0.8, s * 0.8);
    }
    x.fillStyle = BEAD.y; x.fillRect(x0, y0, w, 2); x.fillRect(x0, y0 + h - 2, w, 2);
  }
  // rumbai manik: untaian tegak warna-warni dengan butir di ujung
  function beadFringe(x, x0, y0, w, h) {
    const cols = [BEAD.y, BEAD.r, BEAD.g, BEAD.w, BEAD.b, BEAD.o];
    for (let i = 0, cx = x0 + 1; cx < x0 + w - 1; cx += 4, i++) {
      x.fillStyle = cols[i % cols.length];
      const L = h * (0.85 + ((i * 7) % 5) * 0.03);
      x.fillRect(cx, y0, 2, L);
      x.beginPath(); x.arc(cx + 1, y0 + L, 2, 0, 7); x.fill();
    }
  }
  // motif sulur aso bertingkat simetris (gaya sulaman manik)
  function asoMotif(x, cx, cy, s, pal) {
    x.lineCap = 'round'; x.lineJoin = 'round';
    const curl = (sx, sy, dir, r) => {
      x.beginPath(); x.moveTo(sx, sy);
      x.bezierCurveTo(sx + dir * r * 0.9, sy - r * 0.1, sx + dir * r * 1.3, sy - r * 0.9, sx + dir * r * 0.8, sy - r * 1.1);
      x.bezierCurveTo(sx + dir * r * 0.4, sy - r * 1.2, sx + dir * r * 0.35, sy - r * 0.7, sx + dir * r * 0.65, sy - r * 0.7);
      x.stroke();
    };
    const pass = (col, lw) => {
      x.strokeStyle = col; x.lineWidth = lw;
      x.beginPath(); x.moveTo(cx, cy - s); x.lineTo(cx, cy + s); x.stroke();
      [-0.62, 0, 0.62].forEach((k, i) => {
        const r = s * (i === 1 ? 0.55 : 0.42);
        curl(cx, cy + k * s + r * 0.4, 1, r); curl(cx, cy + k * s + r * 0.4, -1, r);
      });
    };
    pass(pal[0], s * 0.16); pass(pal[1], s * 0.08);
    const dia = (dy, r, c1, c2) => {
      x.fillStyle = c1; x.beginPath(); x.moveTo(cx, cy + dy - r); x.lineTo(cx + r * 0.75, cy + dy); x.lineTo(cx, cy + dy + r); x.lineTo(cx - r * 0.75, cy + dy); x.closePath(); x.fill();
      x.fillStyle = c2; x.beginPath(); x.moveTo(cx, cy + dy - r * 0.5); x.lineTo(cx + r * 0.38, cy + dy); x.lineTo(cx, cy + dy + r * 0.5); x.lineTo(cx - r * 0.38, cy + dy); x.closePath(); x.fill();
    };
    dia(-s * 1.05, s * 0.2, pal[2], pal[1]); dia(-s * 0.25, s * 0.16, pal[2], pal[3]); dia(s * 0.45, s * 0.16, pal[2], pal[3]); dia(s * 1.02, s * 0.14, pal[1], pal[2]);
  }
  // bintang bersinar (motif rok perempuan)
  function starMotif(x, cx, cy, s) {
    x.lineCap = 'round';
    [[BEAD.w, s * 0.11], [BEAD.r, s * 0.04]].forEach(([c, lw]) => {
      x.strokeStyle = c; x.lineWidth = lw;
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * s * 1.25, cy + Math.sin(a) * s * 0.95); x.stroke(); }
    });
    x.fillStyle = BEAD.y; x.beginPath(); x.moveTo(cx, cy - s * 0.3); x.lineTo(cx + s * 0.25, cy); x.lineTo(cx, cy + s * 0.3); x.lineTo(cx - s * 0.25, cy); x.closePath(); x.fill();
    x.fillStyle = BEAD.r; x.beginPath(); x.arc(cx, cy, s * 0.1, 0, 7); x.fill();
  }
  function bigCurls(x, cx, cy, s) {
    x.lineCap = 'round';
    [[BEAD.g, s * 0.14], [BEAD.y, s * 0.07]].forEach(([c, lw]) => {
      x.strokeStyle = c; x.lineWidth = lw;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => {
        x.beginPath(); x.moveTo(cx + dx * s * 0.2, cy + dy * s * 0.1);
        x.bezierCurveTo(cx + dx * s * 1.0, cy + dy * s * 0.0, cx + dx * s * 1.2, cy + dy * s * 0.9, cx + dx * s * 0.75, cy + dy * s * 0.85);
        x.bezierCurveTo(cx + dx * s * 0.45, cy + dy * s * 0.8, cx + dx * s * 0.5, cy + dy * s * 0.5, cx + dx * s * 0.72, cy + dy * s * 0.55);
        x.stroke();
      });
    });
  }

  const busanaCache = {};
  function busanaTex(THREE, key, W, H, draw) {
    if (!busanaCache[key]) busanaCache[key] = texCanvas(THREE, W, H, draw);
    return busanaCache[key];
  }

  /** Manekin utuh berbusana manik Dayak. gender: 'l' (laki-laki) | 'p' (perempuan). Origin di alas. */
  function buildDayakMannequin(THREE, gender) {
    const P = gender === 'p';
    const g = new THREE.Group();
    g.name = 'manekin-dayak-' + (P ? 'perempuan' : 'laki');
    const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    const SKIN = new THREE.MeshPhongMaterial({ color: 0xf1ede6, shininess: 60, specular: 0x444444 });
    const BLACK = lam(0x141414, { side: THREE.DoubleSide });
    const up = new THREE.Vector3(0, 1, 0);
    const limb = (a, b, r0, r1, m) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dir = B.clone().sub(A);
      const o = add(new THREE.CylinderGeometry(r1, r0, dir.length(), 12), m || SKIN, 0, 0, 0);
      o.position.copy(A).add(B).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(up, dir.normalize());
      return o;
    };
    const ball = (r, x, y, z, sx, sy, sz, m) => { const o = add(new THREE.SphereGeometry(r, 16, 12), m || SKIN, x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; };
    const curvedPlane = (w, h, k) => {
      const geo = new THREE.PlaneGeometry(w, h, 14, 1), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const vx = p.getX(i); p.setZ(i, -vx * vx * k); }
      geo.computeVertexNormals();
      return geo;
    };
    const texMat = t => new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });

    // alas
    add(new THREE.CylinderGeometry(0.25, 0.27, 0.04, 24), lam(0x3b2112), 0, 0.02, 0);
    // tubuh
    const SH = P ? 0.165 : 0.19, HIP = P ? 0.17 : 0.155;
    [-1, 1].forEach(s => {
      limb([s * 0.08, 0.93, 0], [s * 0.07, 0.5, 0.01], 0.068, 0.052);
      limb([s * 0.07, 0.5, 0.01], [s * 0.065, 0.09, 0], 0.048, 0.036);
      ball(0.038, s * 0.065, 0.065, 0.035, 1, 0.55, 2);
    });
    ball(HIP, 0, 0.97, 0, 1.05, 0.62, 0.72);
    limb([0, 0.97, 0], [0, 1.2, 0], P ? 0.125 : 0.13, P ? 0.11 : 0.125);
    ball(SH - 0.02, 0, 1.34, 0, 1.05, 1.0, 0.68);
    [-1, 1].forEach(s => {
      ball(0.06, s * SH, 1.45, 0, 1, 0.9, 1);
      limb([s * SH, 1.45, 0], [s * (SH + 0.045), 1.17, 0.02], 0.047, 0.04);
      limb([s * (SH + 0.045), 1.17, 0.02], [s * (SH + 0.06), 0.93, 0.07], 0.038, 0.03);
      ball(0.034, s * (SH + 0.062), 0.89, 0.075, 0.8, 1.3, 0.6);
    });
    limb([0, 1.5, 0], [0, 1.6, 0], 0.042, 0.038);
    ball(0.098, 0, 1.7, 0.005, 0.92, 1.16, 1.02);
    if (P) {
      // rambut hitam panjang
      ball(0.104, 0, 1.715, -0.01, 0.95, 1.12, 1.0, lam(0x17110d)).scale.z = 0.98;
      const hair = add(new THREE.PlaneGeometry(0.2, 0.34), lam(0x17110d, { side: THREE.DoubleSide }), 0, 1.5, -0.085);
      hair.rotation.x = 0.12;
      // gelang
      [-1, 1].forEach(s => add(new THREE.TorusGeometry(0.034, 0.008, 6, 14), lam(0xe3d4b0), s * (SH + 0.058), 0.98, 0.06).rotation.x = Math.PI / 2);
    }

    if (!P) {
      // --- Rompi hitam terbuka bermanik + rumbai ---
      const vest = busanaTex(THREE, 'vest-l', 512, 512, (x, W, H) => {
        x.clearRect(0, 0, W, H);
        const panel = (x0, x1, inner) => {
          const sh = new Path2D();
          sh.moveTo(x0, 40); sh.lineTo(x1, 0); sh.lineTo(x1, 430); sh.lineTo(x0, 430); sh.closePath();
          x.save(); x.clip(sh);
          x.fillStyle = BEAD.k; x.fillRect(0, 0, W, H);
          asoMotif(x, (x0 + x1) / 2, 230, 120, [BEAD.g, BEAD.y, BEAD.r, BEAD.w]);
          beadBand(x, x0, 370, x1 - x0, 26);
          x.restore();
          x.strokeStyle = BEAD.r; x.lineWidth = 16; x.stroke(sh);
          x.strokeStyle = BEAD.y; x.lineWidth = 7; x.setLineDash([6, 4]); x.stroke(sh); x.setLineDash([]);
          beadFringe(x, x0, 430, x1 - x0, 76);
        };
        panel(14, 200); panel(312, 498);
        beadGrain(x, W, 430, 4);
      });
      add(curvedPlane(0.46, 0.46, 1.1), texMat(vest), 0, 1.25, 0.128);
      const back = add(curvedPlane(0.44, 0.38, 1.1), BLACK, 0, 1.29, -0.125);
      back.scale.z = -1;
      // kalung taring
      for (let i = 0; i < 22; i++) {
        const a = (i / 21 - 0.5) * Math.PI * 1.1;
        add(new THREE.SphereGeometry(0.009, 6, 5), lam(i % 3 ? 0xe8dcc4 : 0x8a5a2e), Math.sin(a) * 0.07, 1.5 - Math.cos(a) * 0.09, 0.08 + Math.cos(a) * 0.02).castShadow = false;
      }
      [-1, 0, 1].forEach(s => {
        const fang = add(new THREE.ConeGeometry(0.012, 0.07, 6), lam(0xf4efe2), s * 0.035, 1.38 + Math.abs(s) * 0.02, 0.12);
        fang.rotation.z = s * 0.6 + Math.PI;
      });
      // rok/cawat hitam selutut + sabuk manik
      const skirtT = busanaTex(THREE, 'rok-l', 512, 128, (x, W, H) => {
        x.fillStyle = BEAD.k; x.fillRect(0, 0, W, H);
        beadBand(x, 0, 0, W, 22);
        beadGrain(x, W, H, 4);
      });
      const skirt = add(new THREE.CylinderGeometry(0.175, 0.205, 0.4, 24, 1, true, -Math.PI, Math.PI * 2), new THREE.MeshLambertMaterial({ map: skirtT, side: THREE.DoubleSide }), 0, 0.8, 0);
      skirt.scale.z = 0.8;
      // panel depan bermotif + rumbai
      const apron = busanaTex(THREE, 'apron-l', 256, 640, (x, W, H) => {
        x.clearRect(0, 0, W, H);
        x.fillStyle = BEAD.k; x.fillRect(10, 0, W - 20, 520);
        asoMotif(x, W / 2, 230, 150, [BEAD.o, BEAD.y, BEAD.g, BEAD.w]);
        beadBand(x, 10, 440, W - 20, 60);
        x.strokeStyle = BEAD.y; x.lineWidth = 8; x.strokeRect(14, 4, W - 28, 512);
        beadGrain(x, W, 520, 4);
        beadFringe(x, 14, 520, W - 28, 118);
      });
      add(new THREE.PlaneGeometry(0.21, 0.52), texMat(apron), 0, 0.74, 0.168).rotation.x = 0.04;
    } else {
      // --- Baju hitam bermanik penuh + rumbai di pinggul ---
      const top = busanaTex(THREE, 'top-p', 512, 560, (x, W, H) => {
        x.clearRect(0, 0, W, H);
        const sh = new Path2D();
        sh.moveTo(20, 40); sh.lineTo(150, 0); sh.lineTo(W / 2, 110); sh.lineTo(W - 150, 0); sh.lineTo(W - 20, 40); sh.lineTo(W - 20, 470); sh.lineTo(20, 470); sh.closePath();
        x.save(); x.clip(sh);
        x.fillStyle = BEAD.k; x.fillRect(0, 0, W, H);
        asoMotif(x, 130, 250, 110, [BEAD.o, BEAD.y, BEAD.g, BEAD.w]);
        asoMotif(x, W - 130, 250, 110, [BEAD.o, BEAD.y, BEAD.g, BEAD.w]);
        bigCurls(x, W / 2, 330, 70);
        beadBand(x, 0, 400, W, 28);
        x.fillStyle = BEAD.r; x.fillRect(W / 2 - 4, 110, 8, 290);
        x.restore();
        x.strokeStyle = BEAD.r; x.lineWidth = 12; x.stroke(sh);
        x.strokeStyle = BEAD.y; x.lineWidth = 5; x.setLineDash([6, 4]); x.stroke(sh); x.setLineDash([]);
        beadGrain(x, W, 470, 4);
        beadFringe(x, 24, 470, W - 48, 86);
      });
      add(curvedPlane(0.44, 0.46, 1.25), texMat(top), 0, 1.24, 0.13);
      const back = add(curvedPlane(0.4, 0.4, 1.2), BLACK, 0, 1.28, -0.12);
      back.scale.z = -1;
      // kalung manik kuning bersusun
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 20; i++) {
          const a = (i / 19 - 0.5) * Math.PI * 1.05;
          add(new THREE.SphereGeometry(0.008, 6, 5), lam(row === 1 ? 0xc8242c : 0xf2c21c), Math.sin(a) * (0.06 + row * 0.012), 1.5 - Math.cos(a) * (0.05 + row * 0.03), 0.075 + Math.cos(a) * 0.035).castShadow = false;
        }
      }
      // rok panjang hitam bermotif bintang & sulur
      const skirtT = busanaTex(THREE, 'rok-p', 1024, 768, (x, W, H) => {
        x.fillStyle = BEAD.k; x.fillRect(0, 0, W, H);
        beadBand(x, 0, 0, W, 24);
        starMotif(x, W / 2, 300, 200);
        bigCurls(x, W / 2, 300, 150);
        [W / 2 - 260, W / 2 + 260].forEach(cx => asoMotif(x, cx, 300, 130, [BEAD.g, BEAD.y, BEAD.r, BEAD.w]));
        beadBand(x, 0, 560, W, 70);
        beadBand(x, 0, 690, W, 26);
        beadGrain(x, W, H, 4);
      });
      const skirt = add(new THREE.CylinderGeometry(0.172, 0.2, 0.9, 28, 1, true, -Math.PI, Math.PI * 2), new THREE.MeshLambertMaterial({ map: skirtT, side: THREE.DoubleSide }), 0, 0.56, 0);
      skirt.scale.z = 0.78;
      const fr = busanaTex(THREE, 'rumbai', 512, 64, (x, W, H) => { x.clearRect(0, 0, W, H); beadFringe(x, 0, 0, W, H - 4); });
      fr.wrapS = THREE.RepeatWrapping; fr.repeat.x = 2;
      const hem = add(new THREE.CylinderGeometry(0.201, 0.205, 0.07, 28, 1, true), texMat(fr), 0, 0.08, 0);
      hem.scale.z = 0.78;
    }

    // --- Hiasan kepala: ikat kepala manik + bulu enggang & bulu merah ---
    const bandT = busanaTex(THREE, 'ikat-kepala', 512, 64, (x, W, H) => { beadBand(x, 0, 0, W, H); beadGrain(x, W, H, 3); });
    bandT.wrapS = THREE.RepeatWrapping; bandT.repeat.x = 1.5;
    const band = add(new THREE.CylinderGeometry(0.1, 0.102, P ? 0.075 : 0.06, 24, 1, true), new THREE.MeshLambertMaterial({ map: bandT, side: THREE.DoubleSide }), 0, P ? 1.765 : 1.755, 0.004);
    band.scale.set(0.95, 1, 1.06);
    const featherTex = (dark, tone) => busanaTex(THREE, 'bulu-' + tone, 32, 160, (x, W, H) => {
      const fp = new Path2D();
      fp.moveTo(W / 2, 2); fp.bezierCurveTo(W + 2, 20, W - 2, 90, W / 2 + 3, H - 2); fp.lineTo(W / 2 - 3, H - 2); fp.bezierCurveTo(2, 90, -2, 20, W / 2, 2); fp.closePath();
      x.save(); x.clip(fp);
      x.fillStyle = tone; x.fillRect(0, 0, W, H);
      if (dark) { x.fillStyle = dark; x.fillRect(0, 34, W, 46); }
      x.strokeStyle = 'rgba(80,60,40,.3)'; x.lineWidth = 1;
      for (let y = 8; y < H; y += 6) { x.beginPath(); x.moveTo(W / 2, y); x.lineTo(1, y + 8); x.moveTo(W / 2, y); x.lineTo(W - 1, y + 8); x.stroke(); }
      x.restore();
    });
    const fMat = t => new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
    const ENGGANG = fMat(featherTex('#1a1410', '#f4efe2')), MERAH = fMat(featherTex(null, '#d81e2a')), PUTIH = fMat(featherTex(null, '#f7f3ea'));
    const COKLAT = fMat(featherTex('#3a2a1c', '#b8a68a'));
    const feather = (m, w, h, x, y, z, rx, rz) => {
      const geo = new THREE.PlaneGeometry(w, h);
      geo.translate(0, h / 2, 0);
      const f = add(geo, m, x, y, z);
      f.rotation.set(rx, 0, rz);
      f.castShadow = false;
      return f;
    };
    const HY = P ? 1.79 : 1.78;
    // jumbai bulu putih di kedua sisi (dengan inti merah)
    [-1, 1].forEach(s => {
      for (let k = 0; k < 7; k++) {
        const a = (k / 6) * Math.PI * 1.2 - 0.3;
        feather(PUTIH, 0.035, 0.11, s * 0.1, HY - 0.02, 0.0, Math.sin(a) * 0.9, -s * (0.6 + Math.cos(a) * 0.9));
      }
      for (let k = 0; k < 3; k++) feather(MERAH, 0.03, 0.08, s * 0.102, HY - 0.015, 0.01, (k - 1) * 0.5, -s * 1.2);
    });
    if (!P) {
      // dua bulu enggang tegak membentuk V
      [-1, 1].forEach(s => feather(ENGGANG, 0.05, 0.3, s * 0.035, HY + 0.01, -0.01, -0.12, -s * 0.32));
      for (let k = 0; k < 4; k++) feather(PUTIH, 0.035, 0.12, (k - 1.5) * 0.03, HY, 0.02, -0.25, (k - 1.5) * -0.4);
    } else {
      // kipas bulu merah di depan, tiga bulu tinggi di tengah
      for (let k = 0; k < 9; k++) feather(MERAH, 0.035, 0.15, (k - 4) * 0.022, HY + 0.01, 0.07, -0.2, (k - 4) * -0.28);
      feather(ENGGANG, 0.05, 0.36, -0.045, HY + 0.02, 0.0, -0.08, 0.32);
      feather(ENGGANG, 0.05, 0.36, 0.045, HY + 0.02, 0.0, -0.08, -0.32);
      feather(COKLAT, 0.045, 0.42, 0, HY + 0.02, -0.01, -0.05, 0);
      [-1, 1].forEach(s => add(new THREE.SphereGeometry(0.012, 8, 6), lam(0xf2c21c), s * 0.088, 1.65, 0.02));
    }
    return g;
  }

  function buildAlorGaleri(THREE, slot, u, n) {
    const g = new THREE.Group();
    g.name = 'dekor-alor-galeri';
    // Latar = rak kain gantung bawaan paviliun (kain motif Dayak Ketapang); barang ditata di depannya.
    const Y = slot.baseY, ZW = 0.08;   // bidang depan rak kain
    const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
    const add = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; (parent || g).add(o); return o; };
    const WOOD = lam(0xa8743f), WOOD_D = lam(0x7a4e26);

    // Papan nama "ALOR GALERI / KETAPANG" di atas rak, ditopang dua tiang
    const signMat = new THREE.MeshBasicMaterial({ map: alorSignTexture(THREE, (u.plang || u.nama).toUpperCase(), (u.plangSub || 'KETAPANG').toUpperCase(), n) });
    const SW = 1.95, SH = SW * 280 / 1024, SY = slot.signY || Y + 2.62;
    const sign = add(new THREE.BoxGeometry(SW, SH, 0.05), [WOOD_D, WOOD_D, WOOD_D, WOOD_D, signMat, WOOD_D], 0, SY, 0.06);
    [-1, 1].forEach(s => add(new THREE.BoxGeometry(0.06, SY - SH / 2 - (Y + 2.3) + 0.02, 0.06), WOOD_D, s * (SW / 2 - 0.15), (SY - SH / 2 + Y + 2.3) / 2, 0.02));
    sign.castShadow = false;

    // Tangga kayu bersandar di dinding dengan kain tenun ikat & keranjang kecil
    const LAD_X = -1.95, LAD_L = 2.15, lean = -Math.atan2(0.42, LAD_L), zBot = ZW + 0.5;
    const lad = new THREE.Group();
    lad.position.set(LAD_X, Y, zBot);
    lad.rotation.x = lean;
    g.add(lad);
    [-0.29, 0.29].forEach(sx => add(new THREE.BoxGeometry(0.055, LAD_L, 0.045), WOOD, sx, LAD_L / 2, 0, lad));
    const rungs = [0.22, 0.58, 0.94, 1.3, 1.66, 2.02];
    rungs.forEach(ry => add(new THREE.BoxGeometry(0.6, 0.04, 0.035), WOOD, 0, ry, 0, lad));
    const rungPt = (ry) => ({ y: Y + ry * Math.cos(lean), z: zBot + ry * Math.sin(lean) });
    const ikats = [
      ikatTexture(THREE, '#b3261e', '#f1e3c8', '#17110d'),
      ikatTexture(THREE, '#17110d', '#c8242c', '#f1e3c8'),
      ikatTexture(THREE, '#8a1c22', '#f1e3c8', '#e5701c'),
      ikatTexture(THREE, '#1e1614', '#e8d9b8', '#b3261e')
    ];
    // [x di tangga, anak tangga, panjang, motif]
    [[-0.2, 4, 1.25, 0], [-0.08, 5, 1.6, 1], [0.05, 5, 1.72, 3], [0.17, 3, 1.05, 2], [-0.14, 2, 0.55, 2]].forEach(([cx, ri, len, ti], k) => {
      const p = rungPt(rungs[ri]);
      const m = new THREE.MeshLambertMaterial({ map: ikats[ti], side: THREE.DoubleSide, transparent: true, alphaTest: 0.3 });
      const cl = add(new THREE.PlaneGeometry(0.15, len), m, LAD_X + cx, p.y - len / 2 + 0.02, p.z + 0.03 + k * 0.004);
      cl.castShadow = false;
      // lipatan kain di atas anak tangga
      add(new THREE.BoxGeometry(0.15, 0.03, 0.06), new THREE.MeshLambertMaterial({ map: ikats[ti] }), LAD_X + cx, p.y + 0.03, p.z);
    });
    const weaveMat = new THREE.MeshLambertMaterial({ map: weaveTexture(THREE, '#c9a46a', '#3a2414', 2, 1), side: THREE.DoubleSide });
    const smallBasket = (x, y, z, r, h) => {
      const b = new THREE.Group();
      b.position.set(x, y, z);
      add(new THREE.CylinderGeometry(r, r * 0.9, h, 16, 1, true), weaveMat, 0, 0, 0, b);
      add(new THREE.CircleGeometry(r * 0.9, 16), lam(0x8a6232), 0, -h / 2 + 0.005, 0, b).rotation.x = -Math.PI / 2;
      const rim = add(new THREE.TorusGeometry(r, 0.008, 5, 18), lam(0x6b4a2c), 0, h / 2, 0, b);
      rim.rotation.x = Math.PI / 2;
      const handle = add(new THREE.TorusGeometry(r * 0.75, 0.007, 5, 14, Math.PI), lam(0x6b4a2c), 0, h / 2, 0, b);
      handle.castShadow = false;
      g.add(b);
      return b;
    };
    const pTop = rungPt(rungs[5]), pMid = rungPt(rungs[2]);
    smallBasket(LAD_X + 0.18, pTop.y - 0.17, pTop.z + 0.1, 0.085, 0.2);
    smallBasket(LAD_X + 0.4, pTop.y - 0.21, pTop.z + 0.05, 0.07, 0.24);
    smallBasket(LAD_X + 0.1, pMid.y - 0.14, pMid.z + 0.1, 0.075, 0.15);
    smallBasket(LAD_X - 0.38, rungPt(rungs[3]).y - 0.08, rungPt(rungs[3]).z + 0.06, 0.07, 0.09);

    // Bubu (perangkap ikan) bambu tinggi bersandar di dinding
    const prof = [[0.0, 0], [0.15, 0.01], [0.17, 0.25], [0.165, 0.6], [0.14, 0.95], [0.1, 1.22], [0.05, 1.34], [0.01, 1.38]].map(p => new THREE.Vector2(p[0], p[1]));
    const bubuMat = new THREE.MeshLambertMaterial({ map: bubuTexture(THREE), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    const bubu = new THREE.Group();
    bubu.position.set(-1.12, Y, ZW + 0.25);
    bubu.rotation.x = -0.07;
    g.add(bubu);
    add(new THREE.LatheGeometry(prof, 22), bubuMat, 0, 0, 0, bubu);
    [0.12, 0.35, 0.6, 0.85, 1.08].forEach(y => {
      let r = 0.15;
      for (let i = 1; i < prof.length; i++) if (prof[i].y >= y) { const a = prof[i - 1], b = prof[i]; r = a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); break; }
      const ring = add(new THREE.TorusGeometry(r + 0.004, 0.006, 5, 22), lam(0x6b4422), 0, y, 0, bubu);
      ring.rotation.x = Math.PI / 2;
    });

    // Keranjang tinggi berisi mandau berukir & bulu enggang
    const tall = new THREE.Group();
    tall.position.set(0.95, Y, ZW + 0.45);
    g.add(tall);
    const tallMat = new THREE.MeshLambertMaterial({ map: weaveTexture(THREE, '#c49a5c', '#8a6232', 3, 2), side: THREE.DoubleSide });
    add(new THREE.CylinderGeometry(0.21, 0.19, 0.6, 20, 1, true), tallMat, 0, 0.3, 0, tall);
    add(new THREE.CircleGeometry(0.2, 18), lam(0x6b4a2c), 0, 0.5, 0, tall).rotation.x = -Math.PI / 2;
    add(new THREE.TorusGeometry(0.21, 0.012, 6, 22), lam(0x8a6232), 0, 0.6, 0, tall).rotation.x = Math.PI / 2;
    [[-0.07, 0.03, 0.12, 0.95], [0.02, -0.04, -0.06, 1.05], [0.08, 0.04, 0.18, 0.9], [-0.01, 0.06, -0.2, 0.8]].forEach(([sx, sz, tilt, h], k) => {
      const s = new THREE.Group();
      s.position.set(sx, 0.45, sz);
      s.rotation.set(sz * 2, 0, tilt);
      tall.add(s);
      if (k === 3) {
        // bulu enggang putih berujung hitam
        const fe = add(new THREE.PlaneGeometry(0.06, 0.32), new THREE.MeshLambertMaterial({ map: texCanvas(THREE, 32, 128, (x, W, H) => { x.fillStyle = '#f4efe2'; x.beginPath(); x.ellipse(W / 2, H / 2, W / 2 - 1, H / 2 - 1, 0, 0, 7); x.fill(); x.fillStyle = '#17110d'; x.fillRect(0, 0, W, 30); }), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), 0, h * 0.62, 0, s);
        fe.castShadow = false;
        add(new THREE.CylinderGeometry(0.006, 0.006, h * 0.5, 5), lam(0x4a2c18), 0, h * 0.25, 0, s);
        return;
      }
      // sarung mandau kayu gelap + hulu berukir
      add(new THREE.BoxGeometry(0.045, h * 0.62, 0.022), lam(0x2a1a10), 0, h * 0.31, 0, s);
      add(new THREE.CylinderGeometry(0.019, 0.016, h * 0.16, 8), lam(k === 1 ? 0x7a4e26 : 0x3a2414), 0, h * 0.7, 0, s);
      const head = add(new THREE.BoxGeometry(0.07, 0.05, 0.035), lam(0xd8c8a8), 0.012, h * 0.8, 0, s);
      head.rotation.z = 0.5;
      if (k === 0) add(new THREE.ConeGeometry(0.012, 0.12, 5), lam(0xf4efe2), 0.03, h * 0.88, 0, s).rotation.z = -0.4;
    });

    // Sepasang manekin (laki-laki & perempuan) berbusana manik hitam Dayak dengan hiasan kepala bulu
    const pair = [['l', 1.68, -0.12], ['p', 2.28, -0.2]];
    pair.forEach(([gd, lx, ry]) => {
      const m = buildDayakMannequin(THREE, gd);
      m.position.set(lx, Y, ZW + 0.62);
      m.rotation.y = ry;
      g.add(m);
    });
    return g;
  }

  const DEKOR = { 'alor-galeri': buildAlorGaleri };

  /* ---------------- Lapak (booth) per UMKM ---------------- */
  /* ---------------- Booth kosong: ajakan mengisi booth + kontak pengelola ---------------- */
  // "6285119637693" -> "+62 851-1963-7693"
  function fmtWA(n) {
    const s = normWA(n);
    if (!s) return '';
    const r = s.slice(2);
    return '+62 ' + r.slice(0, 3) + '-' + r.slice(3, 7) + (r.length > 7 ? '-' + r.slice(7) : '');
  }

  // Ikon gelembung chat hijau dengan gagang telepon (generik)
  function drawChatPhone(x, cx, cy, r) {
    x.fillStyle = '#25a35a';
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.beginPath(); x.moveTo(cx - r * 0.75, cy + r * 0.55); x.lineTo(cx - r * 1.02, cy + r * 1.02); x.lineTo(cx - r * 0.35, cy + r * 0.88); x.closePath(); x.fill();
    x.fillStyle = '#fff';
    x.beginPath(); x.arc(cx, cy, r * 0.78, 0, 7); x.fill();
    x.fillStyle = '#25a35a';
    x.save(); x.translate(cx, cy); x.rotate(-0.75);
    roundRect(x, -r * 0.16, -r * 0.5, r * 0.32, r * 1.0, r * 0.12); x.fill();
    roundRect(x, -r * 0.3, -r * 0.56, r * 0.6, r * 0.24, r * 0.1); x.fill();
    roundRect(x, -r * 0.3, r * 0.32, r * 0.6, r * 0.24, r * 0.1); x.fill();
    x.restore();
  }

  // Pita motif tumpal (segitiga) khas Kalimantan untuk tepi poster
  function tumpalBand(x, y0, W, h, flip) {
    x.fillStyle = '#7a1e1e'; x.fillRect(0, y0, W, h);
    const n = Math.ceil(W / (h * 1.1));
    for (let i = 0; i < n; i++) {
      const bx = i * h * 1.1;
      x.fillStyle = i % 2 ? '#e3b341' : '#f4ead2';
      x.beginPath();
      if (flip) { x.moveTo(bx, y0); x.lineTo(bx + h * 1.1, y0); x.lineTo(bx + h * 0.55, y0 + h * 0.85); }
      else { x.moveTo(bx, y0 + h); x.lineTo(bx + h * 1.1, y0 + h); x.lineTo(bx + h * 0.55, y0 + h * 0.15); }
      x.closePath(); x.fill();
    }
  }

  function emptyPosterTexture(THREE, n, wa) {
    return texCanvas(THREE, 600, 800, (x, W, H) => {
      const bg = x.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#fbf4e2'); bg.addColorStop(1, '#efe0bd');
      x.fillStyle = bg; x.fillRect(0, 0, W, H);
      tumpalBand(x, 0, W, 34, true);
      tumpalBand(x, H - 34, W, 34, false);
      x.strokeStyle = '#c99a2a'; x.lineWidth = 6; x.strokeRect(14, 44, W - 28, H - 88);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      // Nomor booth
      x.fillStyle = '#0e2f33'; x.beginPath(); x.arc(W - 70, 100, 40, 0, 7); x.fill();
      x.fillStyle = '#e3b341'; x.font = 'bold 46px Georgia,serif'; x.fillText(String(n), W - 70, 103);
      // Tiga belah ketupat emas di kiri atas (penyeimbang nomor booth)
      [0, 1, 2].forEach(i => {
        const cx = 62 + i * 34, cy = 100;
        x.fillStyle = i === 1 ? '#7a1e1e' : '#c99a2a';
        x.beginPath(); x.moveTo(cx, cy - 22); x.lineTo(cx + 15, cy); x.lineTo(cx, cy + 22); x.lineTo(cx - 15, cy); x.closePath(); x.fill();
      });
      x.fillStyle = '#5c4a22'; x.font = 'bold 30px Georgia,serif'; x.fillText('BOOTH', W / 2, 200);
      x.fillStyle = '#0e5a55'; x.font = 'bold 92px Georgia,serif'; x.fillText('TERSEDIA', W / 2, 270);
      x.fillStyle = '#c99a2a'; x.fillRect(W / 2 - 150, 322, 300, 4);
      x.fillStyle = '#3d2f17'; x.font = '27px Georgia,serif';
      x.fillText('Ruang pamer untuk UMKM,', W / 2, 368);
      x.fillText('pengrajin & kuliner Ketapang', W / 2, 404);
      x.fillStyle = '#7a1e1e'; x.font = 'italic bold 36px Georgia,serif';
      x.fillText('Ingin mengisi booth ini?', W / 2, 478);
      // Pil kontak WhatsApp
      const px = 44, py = 520, pw = W - 88, ph = 112;
      x.fillStyle = '#1f8f4e'; roundRect(x, px, py, pw, ph, 56); x.fill();
      x.fillStyle = '#e9f7ee'; roundRect(x, px + 6, py + 6, ph - 12, ph - 12, 50); x.fill();
      drawChatPhone(x, px + ph / 2, py + ph / 2, 34);
      x.fillStyle = '#fff'; x.textAlign = 'left';
      x.font = 'bold 22px system-ui,Arial,sans-serif'; x.fillText('Hubungi via WhatsApp', px + ph + 8, py + 34);
      let fs = 46; x.font = 'bold ' + fs + 'px system-ui,Arial,sans-serif';
      while (fs > 24 && x.measureText(wa).width > pw - ph - 26) { fs -= 2; x.font = 'bold ' + fs + 'px system-ui,Arial,sans-serif'; }
      x.fillText(wa, px + ph + 8, py + 76);
      x.textAlign = 'center';
      x.fillStyle = '#5c4a22'; x.font = '24px system-ui,Arial,sans-serif';
      x.fillText('Tekan E di depan booth untuk info lengkap', W / 2, 680);
      x.fillStyle = '#0e2f33'; x.font = 'bold 22px Georgia,serif';
      x.fillText('Galeri UMKM · Museum Virtual Ketapang', W / 2, 726);
    });
  }

  function placeholderCardTexture(THREE) {
    return canvasLabel(THREE, 'produk-anda', 320, 220, (x, W, H, fit) => {
      x.fillStyle = '#fbf4e2'; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#b48a4e'; x.lineWidth = 5; x.setLineDash([16, 10]); x.strokeRect(12, 12, W - 24, H - 24); x.setLineDash([]);
      x.fillStyle = '#0e5a55'; x.beginPath(); x.arc(W / 2, 74, 34, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.fillRect(W / 2 - 18, 70, 36, 8); x.fillRect(W / 2 - 4, 56, 8, 36);
      x.fillStyle = '#3d2f17';
      fit('PRODUK ANDA', 'bold #px Georgia,serif', 38, W - 50, W / 2, 140);
      fit('DI SINI', 'bold #px Georgia,serif', 30, W - 50, W / 2, 180);
    });
  }

  // Kain songket untuk taplak & juntai depan meja
  function songketRunnerTexture(THREE) {
    return texCanvas(THREE, 256, 128, (x, W, H) => {
      x.fillStyle = '#7a1e1e'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#e3b341'; x.fillRect(0, 6, W, 4); x.fillRect(0, H - 10, W, 4);
      for (let i = 0; i < 8; i++) {
        const cx = 16 + i * 32, cy = H / 2;
        x.fillStyle = '#e3b341';
        x.beginPath(); x.moveTo(cx, cy - 26); x.lineTo(cx + 14, cy); x.lineTo(cx, cy + 26); x.lineTo(cx - 14, cy); x.closePath(); x.fill();
        x.fillStyle = '#7a1e1e';
        x.beginPath(); x.moveTo(cx, cy - 14); x.lineTo(cx + 7, cy); x.lineTo(cx, cy + 14); x.lineTo(cx - 7, cy); x.closePath(); x.fill();
        x.fillStyle = '#f4ead2'; x.fillRect(cx - 2, cy - 2, 4, 4);
      }
    }, 1, 1);
  }

  /**
   * Isi meja booth kosong: taplak songket, poster "Booth Tersedia" di kuda-kuda,
   * undakan kosong berkartu "Produk Anda di sini", tanaman, bel layanan & bendera tumpal.
   * sg: info papan nama { signY, bh, zSign } untuk memasang bendera di bawah papan.
   */
  function buildEmptyBoothDecor(THREE, slot, n, d, sg) {
    const g = new THREE.Group();
    g.name = 'booth-tersedia-' + n;
    const L = slot.len, D = slot.dep, Y = slot.topY + 0.012, ZF = D / 2;
    const lam = (o) => new THREE.MeshLambertMaterial(o);
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    const WOOD = lam({ color: 0x6b4026 }), WOOD_D = lam({ color: 0x3b2112 });
    const GOLD = lam({ color: 0xe3b341, emissive: 0x3a2a05 });

    // Taplak songket di atas meja + juntai di depan dengan rumbai emas
    const run = songketRunnerTexture(THREE);
    run.repeat.set(Math.round(L / 0.5), 1); run.wrapS = THREE.RepeatWrapping;
    add(new THREE.BoxGeometry(L - 0.12, 0.006, 0.46), lam({ map: run }), 0, Y - 0.006, ZF - 0.3).castShadow = false;
    // Taplak tengah menutupi kain merah bawaan meja, menjuntai di depan
    const dr = songketRunnerTexture(THREE);
    dr.repeat.set(2.6, 1); dr.wrapS = THREE.RepeatWrapping;
    const drMat = lam({ map: dr, side: THREE.DoubleSide });
    add(new THREE.BoxGeometry(1.32, 0.008, D + 0.17), drMat, 0, Y + 0.002, 0).castShadow = false;
    const drape = add(new THREE.PlaneGeometry(1.32, 0.42), drMat, 0, Y - 0.205, ZF + 0.08);
    drape.castShadow = false;
    add(new THREE.BoxGeometry(1.34, 0.02, 0.02), GOLD, 0, Y - 0.003, ZF + 0.08);
    for (let i = 0; i < 34; i++) add(new THREE.CylinderGeometry(0.006, 0.003, 0.07, 4), GOLD, -0.64 + i * 0.0388, Y - 0.45, ZF + 0.082);

    // Poster di kuda-kuda kayu (tengah meja)
    const wa = fmtWA(d.kontakPengelola) || 'pengelola galeri';
    const PW = 0.56, PH = PW * 800 / 600;
    const easel = new THREE.Group();
    easel.position.set(0, Y, -0.08);
    easel.rotation.x = -0.12;
    g.add(easel);
    const poster = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.02),
      [WOOD_D, WOOD_D, WOOD_D, WOOD_D, new THREE.MeshBasicMaterial({ map: emptyPosterTexture(THREE, n, wa) }), WOOD_D]);
    poster.position.set(0, 0.1 + PH / 2, 0.02);
    poster.castShadow = true;
    easel.add(poster);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.04, PH + 0.04, 0.012), GOLD);
    frame.position.set(0, 0.1 + PH / 2, 0.006);
    easel.add(frame);
    [-1, 1].forEach(s => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, PH + 0.13, 0.03), WOOD);
      leg.position.set(s * (PW / 2 - 0.05), (PH + 0.13) / 2, 0);
      leg.rotation.z = s * 0.06;
      easel.add(leg);
    });
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.08, 0.025, 0.07), WOOD);
    ledge.position.set(0, 0.09, 0.04);
    easel.add(ledge);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.03, PH * 0.9, 0.03), WOOD);
    back.position.set(0, PH * 0.42, -0.16);
    back.rotation.x = 0.3;
    easel.add(back);

    // Undakan kosong di kiri & kanan dengan kartu "Produk Anda di sini"
    const cardMat = lam({ map: placeholderCardTexture(THREE), emissive: 0x222222 });
    [-1, 1].forEach(s => {
      const cx = s * Math.min(0.85, L / 2 - 0.42);
      add(new THREE.BoxGeometry(0.62, 0.07, 0.42), WOOD, cx, Y + 0.035, -0.12);
      add(new THREE.BoxGeometry(0.62, 0.07, 0.22), WOOD, cx, Y + 0.105, -0.22);
      add(new THREE.BoxGeometry(0.64, 0.008, 0.012), GOLD, cx, Y + 0.072, 0.09);
      add(new THREE.BoxGeometry(0.64, 0.008, 0.012), GOLD, cx, Y + 0.142, -0.11);
      [[-0.15, Y + 0.142, -0.2], [0.15, Y + 0.142, -0.2], [0, Y + 0.072, 0.0]].forEach(([dx, y, z], i) => {
        const card = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.008), [WOOD_D, WOOD_D, WOOD_D, WOOD_D, cardMat, WOOD_D]);
        card.geometry.translate(0, 0.07, 0);
        card.position.set(cx + dx, y, z);
        card.rotation.x = -0.25;
        g.add(card);
      });
    });

    // Tanaman pot di ujung kiri belakang
    const pot = add(new THREE.CylinderGeometry(0.075, 0.055, 0.13, 14), lam({ color: 0x9c4a2a }), -L / 2 + 0.16, Y + 0.065, -D / 2 + 0.22);
    add(new THREE.TorusGeometry(0.075, 0.01, 6, 16), GOLD, pot.position.x, Y + 0.128, pot.position.z).rotation.x = Math.PI / 2;
    const leafMat = lam({ color: 0x3f8a3a, side: THREE.DoubleSide });
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, h = 0.18 + (i % 3) * 0.05;
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.06, h), leafMat);
      leaf.geometry.translate(0, h / 2, 0);
      leaf.position.set(pot.position.x, Y + 0.12, pot.position.z);
      leaf.rotation.set(Math.sin(a) * 0.45, a, Math.cos(a) * 0.45);
      g.add(leaf);
    }

    // Bel layanan di kanan depan
    const bx = L / 2 - 0.2, bz = ZF - 0.18;
    add(new THREE.CylinderGeometry(0.06, 0.065, 0.014, 18), WOOD_D, bx, Y + 0.007, bz);
    const bell = add(new THREE.SphereGeometry(0.05, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: 0xd8b04a, emissive: 0x2a1e04 }), bx, Y + 0.014, bz);
    add(new THREE.SphereGeometry(0.01, 8, 6), GOLD, bx, Y + 0.068, bz);
    bell.castShadow = true;

    // Bendera tumpal berjuntai di bawah papan nama
    if (sg) {
      const x0 = -(L / 2 - 0.06), x1 = -x0, cnt = Math.round((x1 - x0) / 0.17);
      const yTop = sg.signY - sg.bh / 2 - 0.05, z = sg.zSign + 0.07;
      const cols = [0xb8322a, 0xe3b341, 0x0e5a55, 0xf4ead2];
      const sag = t => -0.09 * Math.sin(Math.PI * t);
      const pts = [];
      for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, yTop + sag(t), z)); }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b2112 })));
      const tri = new THREE.Shape(); tri.moveTo(-0.06, 0); tri.lineTo(0.06, 0); tri.lineTo(0, -0.12); tri.closePath();
      const tg = new THREE.ShapeGeometry(tri);
      for (let i = 0; i < cnt; i++) {
        const t = (i + 0.5) / cnt;
        const f = new THREE.Mesh(tg, lam({ color: cols[i % cols.length], side: THREE.DoubleSide }));
        f.position.set(x0 + (x1 - x0) * t, yTop + sag(t), z);
        f.rotation.z = (t - 0.5) * 0.2;
        g.add(f);
      }
    }
    return g;
  }

  function boothOf(d, n) {
    return (d && n != null) ? (d.umkm.find(u => Number(u.booth) === Number(n)) || null) : null;
  }

  function makeBoothSignTexture(THREE, n, u, bw, bh, wa) {
    const W = 1024, H = Math.max(150, Math.round(W * bh / bw));
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (u) { g.addColorStop(0, '#14474c'); g.addColorStop(1, '#0b2a2e'); }
    else { g.addColorStop(0, '#f6ecd6'); g.addColorStop(1, '#e8d8b6'); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e3b341';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    // Lingkaran nomor booth
    const r = H * 0.33, cx = 26 + r, cy = H / 2;
    ctx.fillStyle = '#e3b341';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e2f33';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(r * 1.15) + 'px Georgia,serif';
    ctx.fillText(String(n), cx, cy + r * 0.06);
    // Nama UMKM / status
    const x0 = cx + r + 26, x1 = W - 30, mid = (x0 + x1) / 2, maxW = x1 - x0;
    const title = u ? (u.plang || u.nama).toUpperCase() : 'BOOTH TERSEDIA';
    let fs = Math.round(H * 0.36);
    ctx.font = 'bold ' + fs + 'px Georgia,serif';
    while (fs > 20 && ctx.measureText(title).width > maxW) { fs -= 2; ctx.font = 'bold ' + fs + 'px Georgia,serif'; }
    ctx.fillStyle = u ? '#e3b341' : '#0e2f33';
    ctx.fillText(title, mid, H * 0.42);
    const sub = u ? 'Tekan E · lihat produk & pesan' : (wa ? 'Ingin mengisi? Hubungi WA ' + wa : 'Titipkan produk UMKM Anda di sini');
    let ss = Math.round(H * 0.17);
    ctx.font = ss + 'px system-ui,sans-serif';
    while (ss > 12 && ctx.measureText(sub).width > maxW) { ss -= 1; ctx.font = ss + 'px system-ui,sans-serif'; }
    ctx.fillStyle = u ? '#e6f0ee' : '#5c4a22';
    ctx.fillText(sub, mid, H * 0.75);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  /**
   * Papan nama + kartu produk untuk satu lapak.
   * slot: { x, z, face, len, dep, topY, baseY, signY?, decor? } dalam koordinat lokal paviliun.
   * n: nomor booth (1, 2, ...). Isi lapak dibangun setelah data katalog dimuat.
   */
  function buildBooth(THREE, slot, n) {
    const g = new THREE.Group();
    g.name = 'lapak-umkm-' + n;
    g.position.set(slot.x, 0, slot.z);
    g.rotation.y = slot.face || 0;
    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const M_DARK = mat(0x4a2c18), M_BACK = mat(0x5a3520);
    const M_GOLD = new THREE.MeshLambertMaterial({ color: 0xe3b341, emissive: 0x3a2a05 });
    const M_RATTAN = mat(0xb48a4e);
    const box = (w, h, d, m, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.castShadow = true;
      g.add(b);
      return b;
    };

    onReady(d => {
      const u = boothOf(d, n);
      // Dekor bawaan paviliun disembunyikan untuk lapak bermeja (rak kain tetap tampil sebagai latar)
      if (slot.decor && typeof slot.topY === 'number') slot.decor.visible = false;
      if (u && DEKOR[u.dekor]) { g.add(DEKOR[u.dekor](THREE, slot, u, n)); return; }

      // Papan nama di belakang meja (rak kain: di belakang rak, di atas kain)
      const hasTop = typeof slot.topY === 'number';
      const zSign = hasTop ? -slot.dep / 2 + 0.06 : -slot.dep / 2 - 0.05;
      const signY = slot.signY || (slot.topY + 1.08);
      const bw = slot.len - 0.04;
      const bh = Math.min(0.46, Math.max(0.34, slot.len * 0.2));
      const postFrom = hasTop ? slot.topY : slot.baseY;
      const postTop = signY + bh / 2 + 0.05;
      [-1, 1].forEach(sx => {
        const px = sx * (slot.len / 2 - 0.06);
        box(0.07, postTop - postFrom, 0.07, M_DARK, px, postFrom + (postTop - postFrom) / 2, zSign);
        box(0.1, 0.06, 0.1, M_GOLD, px, postTop + 0.03, zSign);
      });
      const tex = makeBoothSignTexture(THREE, n, u, bw, bh, fmtWA(d.kontakPengelola));
      const face = new THREE.MeshBasicMaterial({ map: tex });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.04), [M_DARK, M_DARK, M_DARK, M_DARK, face, M_DARK]);
      sign.position.set(0, signY, zSign + 0.045);
      g.add(sign);

      if (!u && hasTop) g.add(buildEmptyBoothDecor(THREE, slot, n, d, { signY, bh, zSign: zSign + 0.045 }));
      if (!u || !hasTop) return;
      const ps = d.produk.filter(p => p.umkm === u.id);
      if (!ps.length) return;

      // Lapak campuran: produk ber-aset 3D (sambal/lempok/minyak) di baris depan,
      // produk lain sebagai kartu bergambar di undakan baris belakang.
      if (ps.some(p => ASET3D[p.aset3d])) { layoutMixed(ps); return; }

      // Kartu produk berdiri di tepi depan meja + kemasan contoh di belakangnya
      const CW = 0.28, CH = 0.35;
      const geo = new THREE.BoxGeometry(CW, CH, 0.018);
      geo.translate(0, CH / 2, 0);
      const count = Math.max(1, Math.min(6, Math.floor((slot.len - 0.15) / 0.42)));
      const gap = (slot.len - 0.2) / count;
      const zb = slot.dep / 2 - 0.42, y0 = slot.topY + 0.014;

      // Lapak dengan aset 3D amplang: undakan kayu untuk kantong, nampan cicip & tumpukan kantong
      const amplang = ps.filter(p => p.aset3d === 'amplang');
      const RISER_H = 0.08, zA = slot.dep / 2 - 0.3;
      if (amplang.length) {
        box(slot.len - 0.12, RISER_H, 0.3, mat(0x6b4026), 0, y0 + RISER_H / 2, zA);
        box(slot.len - 0.1, 0.012, 0.31, M_GOLD, 0, y0 + RISER_H + 0.004, zA);
        const backZ = Math.max(-slot.dep / 2 + 0.32, zA - 0.45);
        const tray = buildAmplangTray(THREE);
        tray.position.set(0, y0, backZ + 0.05);
        g.add(tray);
        [-1, 1].forEach((sx, k) => {
          for (let j = 0; j < 2; j++) {
            const lie = buildAmplangBag(THREE, 'kecil', 50 + k * 10 + j);
            const sz = lie.userData.size;
            lie.rotation.order = 'YXZ';
            lie.rotation.set(-Math.PI / 2, sx * 0.35 + j * 0.25, 0);
            lie.position.set(sx * Math.min(0.45, slot.len / 2 - 0.22), y0 + sz.d * 0.45 + j * sz.d * 0.8, backZ + 0.12);
            g.add(lie);
          }
        });
      }
      for (let i = 0; i < count; i++) {
        const p = ps[i % ps.length];
        const x = -slot.len / 2 + 0.1 + gap * (i + 0.5);
        if (p.aset3d) {
          // Produk ber-aset 3D: cukup label harga kecil di depan kantong agar kantong terlihat
          const tag = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.085, 0.01), [M_BACK, M_BACK, M_BACK, M_BACK, priceTagMaterial(THREE, p), M_BACK]);
          tag.geometry.translate(0, 0.0425, 0);
          tag.position.set(x, y0, slot.dep / 2 - 0.07);
          tag.rotation.x = -0.45;
          g.add(tag);
        } else {
          const card = new THREE.Mesh(geo, [M_BACK, M_BACK, M_BACK, M_BACK, cardMaterial(THREE, p), M_BACK]);
          card.position.set(x, slot.topY + 0.014, slot.dep / 2 - 0.15);
          card.rotation.x = -0.2;
          card.castShadow = true;
          g.add(card);
        }

        const col = parseInt(String(p.warna || '#c9a05a').replace('#', ''), 16) || 0xc9a05a;
        const M_P = mat(col);
        if (p.aset3d === 'amplang') {
          const bag = buildAmplangBag(THREE, p.ukuran, 11 + i * 7);
          bag.position.set(x, y0 + RISER_H + 0.01, zA);
          bag.rotation.x = -0.1;
          g.add(bag);
        } else if (p.kategori === 'kain') {
          [0, 1, 2].forEach(k => box(0.3, 0.05, 0.22, k % 2 ? M_GOLD : M_P, x, y0 + 0.025 + k * 0.052, zb));
        } else if (p.kategori === 'kerajinan') {
          const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.18, 10), M_RATTAN);
          b.position.set(x, y0 + 0.09, zb);
          b.castShadow = true;
          g.add(b);
          box(0.16, 0.02, 0.16, M_P, x, y0 + 0.185, zb);
        } else {
          box(0.17, 0.24, 0.07, M_P, x - 0.05, y0 + 0.12, zb);
          box(0.18, 0.035, 0.075, M_GOLD, x - 0.05, y0 + 0.235, zb);
          box(0.15, 0.2, 0.065, M_P, x + 0.09, y0 + 0.1, zb + 0.02).rotation.y = -0.25;
        }
      }
    });

    function layoutMixed(ps) {
      const y0 = slot.topY + 0.014;
      const p3 = ps.filter(p => ASET3D[p.aset3d]), pc = ps.filter(p => !ASET3D[p.aset3d]);
      // Baris depan: taplak + aset 3D, label harga di tepi meja
      const zF = slot.dep / 2 - 0.3;
      box(slot.len - 0.1, 0.006, 0.5, mat(0x8a2f25), 0, y0 + 0.003, zF + 0.02);
      box(slot.len - 0.1, 0.008, 0.03, M_GOLD, 0, y0 + 0.004, zF + 0.27);
      const gapF = (slot.len - 0.2) / p3.length;
      p3.forEach((p, i) => {
        const x = -slot.len / 2 + 0.1 + gapF * (i + 0.5);
        const m = ASET3D[p.aset3d](THREE);
        m.scale.setScalar(1.3);
        m.position.set(x, y0 + 0.006, zF - 0.04);
        g.add(m);
        const tag = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.085, 0.01), [M_BACK, M_BACK, M_BACK, M_BACK, priceTagMaterial(THREE, p), M_BACK]);
        tag.geometry.translate(0, 0.0425, 0);
        tag.position.set(x, y0, slot.dep / 2 - 0.07);
        tag.rotation.x = -0.45;
        g.add(tag);
      });
      if (!pc.length) return;
      // Baris belakang: undakan kayu dengan kartu produk lain
      const RH = 0.14, zB = -slot.dep / 2 + 0.3;
      box(slot.len - 0.12, RH, 0.32, mat(0x6b4026), 0, y0 + RH / 2, zB);
      box(slot.len - 0.1, 0.012, 0.33, M_GOLD, 0, y0 + RH + 0.004, zB);
      const CW = 0.28, CH = 0.35;
      const geo = new THREE.BoxGeometry(CW, CH, 0.018);
      geo.translate(0, CH / 2, 0);
      const n = Math.min(pc.length, Math.max(1, Math.floor((slot.len - 0.15) / 0.34)));
      const gapB = (slot.len - 0.2) / n;
      for (let i = 0; i < n; i++) {
        const card = new THREE.Mesh(geo, [M_BACK, M_BACK, M_BACK, M_BACK, cardMaterial(THREE, pc[i]), M_BACK]);
        card.position.set(-slot.len / 2 + 0.1 + gapB * (i + 0.5), y0 + RH + 0.01, zB + 0.04);
        card.rotation.x = -0.15;
        card.castShadow = true;
        g.add(card);
      }
    }
    return g;
  }

  /* ---------------- Panel katalog (UI) ---------------- */
  let root = null, els = {}, state = { q: '', kat: 'semua', detail: null, qty: 1, req: null, mode: { type: 'all' } }, opts = null, lastFocus = null;

  function ensureUI() {
    if (root) return;
    root = document.createElement('div');
    root.id = 'uk-root';
    root.className = 'uk-backdrop';
    root.hidden = true;
    root.innerHTML = `
      <div class="uk-panel" role="dialog" aria-modal="true" aria-labelledby="uk-title" tabindex="-1">
        <header class="uk-head">
          <div class="uk-head-txt">
            <span class="uk-kicker">Galeri UMKM &amp; Pusat Oleh-Oleh Ketapang</span>
            <h2 id="uk-title">Katalog Produk UMKM</h2>
          </div>
          <button type="button" class="uk-close" aria-label="Tutup katalog">✕</button>
        </header>
        <div class="uk-sample" hidden>Data contoh. Produk dan harga di bawah ini belum asli.</div>
        <div class="uk-store" hidden></div>
        <div class="uk-tools">
          <input type="search" class="uk-search" placeholder="Cari produk atau UMKM…" aria-label="Cari produk atau UMKM" autocomplete="off">
          <div class="uk-chips" role="toolbar" aria-label="Filter kategori"></div>
        </div>
        <div class="uk-body">
          <div class="uk-status" role="status"></div>
          <div class="uk-grid"></div>
          <div class="uk-detail" hidden></div>
        </div>
        <footer class="uk-foot"></footer>
      </div>`;
    document.body.appendChild(root);
    els = {
      panel: root.querySelector('.uk-panel'),
      close: root.querySelector('.uk-close'),
      sample: root.querySelector('.uk-sample'),
      store: root.querySelector('.uk-store'),
      kicker: root.querySelector('.uk-kicker'),
      title: root.querySelector('#uk-title'),
      tools: root.querySelector('.uk-tools'),
      search: root.querySelector('.uk-search'),
      chips: root.querySelector('.uk-chips'),
      body: root.querySelector('.uk-body'),
      status: root.querySelector('.uk-status'),
      grid: root.querySelector('.uk-grid'),
      detail: root.querySelector('.uk-detail'),
      foot: root.querySelector('.uk-foot')
    };

    // Jangan biarkan ketikan/klik di panel menggerakkan karakter game
    root.addEventListener('keydown', e => { onKey(e); e.stopPropagation(); });
    ['keyup', 'pointerdown', 'pointerup', 'click', 'wheel', 'touchstart', 'touchmove'].forEach(t =>
      root.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    root.addEventListener('mousedown', e => { if (e.target === root) close(); });
    els.close.addEventListener('click', close);
    els.search.addEventListener('input', () => { state.q = els.search.value.trim().toLowerCase(); renderGrid(); });
    els.chips.addEventListener('click', e => {
      const b = e.target.closest('[data-kat]');
      if (!b) return;
      state.kat = b.dataset.kat;
      renderChips();
      renderGrid();
    });
    els.grid.addEventListener('click', e => {
      const b = e.target.closest('[data-id]');
      if (b) showDetail(b.dataset.id);
    });
    els.status.addEventListener('click', e => { if (e.target.closest('.uk-retry')) refresh(); });
    els.store.addEventListener('click', e => { if (e.target.closest('[data-act="semua"]')) showAllCatalog(); });
    // Statistik: catat klik tombol WhatsApp (tanpa data pribadi pengunjung)
    root.addEventListener('click', e => {
      if (!e.target.closest('a.uk-wa') || !global.MuseumStat) return;
      try {
        const p = state.detail, m = state.mode;
        if (p) {
          MuseumStat.klikWA({
            aksi: p.stok === 'habis' ? 'tanya-stok' : (p.stok === 'pre-order' ? 'pre-order' : 'pesan'),
            booth: p.penjual.booth || '', umkm: p.penjual.nama, produk: p.nama, qty: state.qty
          });
        } else if (m.type === 'tersedia') {
          MuseumStat.klikWA({ aksi: 'daftar-booth', booth: m.n, umkm: 'Booth tersedia', produk: '' });
        }
      } catch (_) { }
    });
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      if (state.detail) showList(); else close();
      return;
    }
    if (e.key === 'Tab') {
      const f = [...els.panel.querySelectorAll('button:not([disabled]),input,a[href]')].filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  }

  function refresh() {
    els.status.innerHTML = '<span class="uk-spin" aria-hidden="true"></span> Memuat katalog…';
    els.grid.innerHTML = '';
    load(!data).then(d => {
      els.status.textContent = '';
      els.foot.innerHTML = (d.diperbarui ? 'Harga per <b>' + esc(tanggalID(d.diperbarui)) + '</b>. ' : '') +
        'Pemesanan &amp; pembayaran langsung dengan penjual melalui WhatsApp. Museum tidak memproses pembayaran.';
      resolveMode(d);
      renderMode();
      renderChips();
      renderGrid();
    }).catch(() => {
      els.status.innerHTML = 'Katalog belum bisa dimuat. Periksa koneksi internet. <button type="button" class="uk-retry">Coba lagi</button>';
    });
  }

  function resolveMode(d) {
    if (state.req == null) { state.mode = { type: 'all' }; return; }
    const u = boothOf(d, state.req);
    state.mode = u ? { type: 'booth', n: state.req, umkm: u } : { type: 'tersedia', n: state.req };
  }

  function waPengelola(n) {
    const nomor = normWA(data.kontakPengelola);
    const pesan = 'Halo pengelola Galeri UMKM Museum Virtual Ketapang, saya ingin mengisi' +
      (n != null ? ' Booth ' + n : ' booth') + ' dengan produk UMKM saya.\n\nNama UMKM: \nJenis produk: \nLokasi: \n\nMohon info syarat dan caranya. Terima kasih.';
    return { url: 'https://wa.me/' + nomor + '?text=' + encodeURIComponent(pesan), langsung: !!nomor };
  }

  function renderMode() {
    const m = state.mode;
    const contoh = m.type === 'booth' ? m.umkm.contoh : m.type === 'all' ? data.contoh : false;
    els.sample.hidden = !contoh;
    els.sample.textContent = m.type === 'booth'
      ? 'Data contoh. Produk dan harga di booth ini belum asli.'
      : (data.produk.every(p => p.penjual.contoh) ? 'Data contoh. Produk dan harga di bawah ini belum asli.' : 'Sebagian produk dan harga masih data contoh (ditandai "Contoh").');
    els.kicker.textContent = m.type === 'all' ? 'Galeri UMKM & Pusat Oleh-Oleh Ketapang' : 'Booth ' + m.n + ' · Galeri UMKM Ketapang';
    els.title.textContent = m.type === 'booth' ? m.umkm.nama : m.type === 'tersedia' ? 'Booth ' + m.n + ' Tersedia' : 'Katalog Produk UMKM';
    els.search.placeholder = m.type === 'booth' ? 'Cari produk di booth ini…' : 'Cari produk atau UMKM…';
    if (m.type === 'booth') {
      const u = m.umkm;
      const n = data.produk.filter(p => p.umkm === u.id).length;
      els.store.innerHTML =
        '<div class="uk-store-txt">' +
        (u.lokasi ? '<span class="uk-store-loc">📍 ' + esc(u.lokasi) + '</span>' : '') +
        (u.kontak ? '<span class="uk-store-loc">👤 Hubungi: ' + esc(u.kontak) + '</span>' : '') +
        (u.deskripsi ? '<p>' + esc(u.deskripsi) + '</p>' : '') +
        '<span class="uk-store-count">' + n + ' produk di booth ini</span></div>' +
        '<button type="button" class="uk-link-btn" data-act="semua">Lihat semua UMKM →</button>';
    } else if (m.type === 'tersedia') {
      const { url, langsung } = waPengelola(m.n);
      els.store.innerHTML =
        '<div class="uk-store-txt uk-free"><b>Booth ini masih kosong dan siap diisi.</b>' +
        '<p>Punya produk UMKM, kerajinan, atau kuliner khas Ketapang? Isi booth ini agar produk Anda tampil di Galeri UMKM dan di katalog museum virtual.</p>' +
        (fmtWA(data.kontakPengelola) ? '<p class="uk-free-wa">📞 WhatsApp pengelola: <b>' + esc(fmtWA(data.kontakPengelola)) + '</b></p>' : '') +
        '<a class="uk-wa" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">Hubungi pengelola via WhatsApp</a>' +
        '<p class="uk-wa-note">' + (langsung ? 'Pesan pendaftaran akan terbuka di WhatsApp pengelola galeri.' : 'Nomor pengelola belum diisi. WhatsApp akan meminta Anda memilih kontak tujuan.') + '</p></div>' +
        '<button type="button" class="uk-link-btn" data-act="semua">Lihat semua UMKM →</button>';
    } else {
      els.store.innerHTML = '';
    }
    syncVisibility();
  }

  function syncVisibility() {
    const m = state.mode, inDetail = !!state.detail;
    els.store.hidden = inDetail || m.type === 'all';
    els.tools.hidden = inDetail || m.type === 'tersedia';
    els.chips.hidden = m.type !== 'all';
    els.grid.hidden = inDetail || m.type === 'tersedia';
    els.detail.hidden = !inDetail;
  }

  function showAllCatalog() {
    state.req = null;
    state.mode = { type: 'all' };
    state.q = ''; state.kat = 'semua'; els.search.value = '';
    renderMode();
    renderChips();
    renderGrid();
    els.body.scrollTop = 0;
    els.panel.focus({ preventScroll: true });
  }

  function renderChips() {
    if (!data) return;
    const count = id => data.produk.filter(p => id === 'semua' || p.kategori === id).length;
    const all = [{ id: 'semua', nama: 'Semua', ikon: '🛍️' }].concat(data.kategori);
    els.chips.innerHTML = all.filter(k => count(k.id) > 0).map(k =>
      `<button type="button" class="uk-chip${state.kat === k.id ? ' on' : ''}" data-kat="${esc(k.id)}" aria-pressed="${state.kat === k.id}">` +
      `<span aria-hidden="true">${esc(k.ikon || '')}</span> ${esc(k.nama)} <small>${count(k.id)}</small></button>`).join('');
  }

  function filtered() {
    const m = state.mode;
    return data.produk.filter(p => {
      if (m.type === 'booth' && p.umkm !== m.umkm.id) return false;
      if (m.type === 'all' && state.kat !== 'semua' && p.kategori !== state.kat) return false;
      if (!state.q) return true;
      return (p.nama + ' ' + p.penjual.nama + ' ' + (p.deskripsi || '') + ' ' + (p.penjual.lokasi || '')).toLowerCase().includes(state.q);
    });
  }

  function imgFor(p) { return p.foto || illustrationURL(p); }

  function renderGrid() {
    if (!data) return;
    const list = filtered();
    if (!list.length) {
      const m = state.mode;
      const kosong = m.type === 'booth' && !state.q && !data.produk.some(p => p.umkm === m.umkm.id);
      els.grid.innerHTML = kosong
        ? '<p class="uk-empty">Daftar produk ' + esc(m.umkm.nama) + ' segera hadir. Untuk sementara, silakan hubungi penjual langsung.</p>'
        : '<p class="uk-empty">Produk tidak ditemukan. Coba kata kunci atau kategori lain.</p>';
      return;
    }
    els.grid.innerHTML = list.map(p => {
      const st = STOK[p.stok];
      return `<button type="button" class="uk-card" data-id="${esc(p.id)}">
        <span class="uk-img"><img src="${esc(imgFor(p))}" alt="" loading="lazy" data-fallback="${esc(p.id)}"><span class="uk-badge ${st.cls}">${st.label}</span>${p.penjual.contoh ? '<span class="uk-contoh">Contoh</span>' : ''}</span>
        <span class="uk-info">
          <span class="uk-name">${esc(p.nama)}</span>
          <span class="uk-seller">${esc(p.penjual.nama)}</span>
          <span class="uk-price">${hargaTampil(p)}${p.harga > 0 ? ` <small>/ ${esc(p.satuan || 'pcs')}</small>` : ''}</span>
        </span>
      </button>`;
    }).join('');
    attachFallback(els.grid);
  }

  function attachFallback(scope) {
    scope.querySelectorAll('img[data-fallback]').forEach(img => {
      img.addEventListener('error', () => {
        const p = data.produk.find(x => x.id === img.dataset.fallback);
        if (p && !img.dataset.failed) { img.dataset.failed = '1'; img.src = illustrationURL(p); }
      }, { once: true });
    });
  }

  function waLink(p, qty) {
    const nomor = normWA(p.penjual.wa) || normWA(data.kontakPengelola);
    const habis = p.stok === 'habis';
    const pesan = habis
      ? `Halo ${p.penjual.nama}, saya melihat produk *${p.nama}* di Katalog Galeri UMKM Museum Virtual Ketapang. Kapan produk ini tersedia lagi?`
      : `Halo ${p.penjual.nama}, saya melihat produk *${p.nama}* (${p.harga > 0 ? hargaTampil(p) + '/' + (p.satuan || 'pcs') : 'mohon info harganya'}${p.isi ? ', ' + p.isi : ''}) di Katalog Galeri UMKM Museum Virtual Ketapang.\n\n` +
        `Saya ingin ${p.stok === 'pre-order' ? 'pre-order' : 'memesan'} *${qty} ${p.satuan || 'pcs'}*${p.harga > 0 ? ' (perkiraan ' + rupiah(p.harga * qty) + ')' : ''}.\n` +
        `Apakah masih tersedia? Terima kasih.`;
    return { url: 'https://wa.me/' + nomor + '?text=' + encodeURIComponent(pesan), langsung: !!nomor };
  }

  function showDetail(id) {
    const p = data && data.produk.find(x => x.id === id);
    if (!p) return;
    state.detail = p;
    state.qty = 1;
    const st = STOK[p.stok];
    const habis = p.stok === 'habis';
    syncVisibility();
    els.detail.innerHTML = `
      <button type="button" class="uk-back">← Kembali ke katalog</button>
      <div class="uk-d-wrap">
        <div class="uk-d-img"><img src="${esc(imgFor(p))}" alt="${esc(p.nama)}" data-fallback="${esc(p.id)}"></div>
        <div class="uk-d-info">
          <span class="uk-badge ${st.cls}">${st.label}</span>
          <h3>${esc(p.nama)}</h3>
          <p class="uk-d-price">${hargaTampil(p)} <small>${p.harga > 0 ? '/ ' + esc(p.satuan || 'pcs') : ''}${p.isi ? (p.harga > 0 ? ' · ' : '') + esc(p.isi) : ''}</small></p>
          <p class="uk-d-desc">${esc(p.deskripsi || '')}</p>
          <div class="uk-d-seller">
            <b>${esc(p.penjual.nama)}</b>${p.penjual.lokasi ? ' <span>· ' + esc(p.penjual.lokasi) + '</span>' : ''}
            ${p.penjual.deskripsi ? '<p>' + esc(p.penjual.deskripsi) + '</p>' : ''}
          </div>
          ${habis ? '' : `<div class="uk-qty" role="group" aria-label="Jumlah pesanan">
            <span>Jumlah</span>
            <button type="button" class="uk-q-btn" data-q="-1" aria-label="Kurangi">−</button>
            <output class="uk-q-val" aria-live="polite">1</output>
            <button type="button" class="uk-q-btn" data-q="1" aria-label="Tambah">+</button>
            <span class="uk-q-total"></span>
          </div>`}
          <a class="uk-wa" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
            <span class="uk-wa-txt"></span>
          </a>
          <p class="uk-wa-note"></p>
        </div>
      </div>`;
    attachFallback(els.detail);
    els.detail.querySelector('.uk-back').addEventListener('click', showList);
    els.detail.querySelectorAll('.uk-q-btn').forEach(b => b.addEventListener('click', () => {
      state.qty = Math.max(1, Math.min(99, state.qty + Number(b.dataset.q)));
      updateOrder();
    }));
    updateOrder();
    els.body.scrollTop = 0;
    els.detail.querySelector('.uk-back').focus({ preventScroll: true });
  }

  function updateOrder() {
    const p = state.detail;
    if (!p) return;
    const habis = p.stok === 'habis';
    const v = els.detail.querySelector('.uk-q-val');
    if (v) v.textContent = state.qty;
    const tot = els.detail.querySelector('.uk-q-total');
    if (tot) tot.textContent = state.qty > 1 && p.harga > 0 ? '≈ ' + rupiah(p.harga * state.qty) : '';
    const minus = els.detail.querySelector('[data-q="-1"]');
    if (minus) minus.disabled = state.qty <= 1;
    const { url, langsung } = waLink(p, state.qty);
    const a = els.detail.querySelector('.uk-wa');
    a.href = url;
    a.querySelector('.uk-wa-txt').textContent = habis ? 'Tanya stok via WhatsApp' : (p.stok === 'pre-order' ? 'Pre-order via WhatsApp' : 'Pesan via WhatsApp');
    els.detail.querySelector('.uk-wa-note').textContent = langsung
      ? 'Pesan otomatis akan terbuka di WhatsApp dan dikirim langsung ke penjual.'
      : 'Nomor penjual belum tersedia. WhatsApp akan meminta Anda memilih kontak tujuan.';
  }

  function showList() {
    state.detail = null;
    els.detail.innerHTML = '';
    syncVisibility();
    els.panel.focus({ preventScroll: true });
  }

  function open(o) {
    ensureUI();
    if (!root.hidden) return;
    opts = o || {};
    state.req = opts.booth != null ? Number(opts.booth) : null;
    state.mode = { type: 'all' };
    state.q = ''; state.kat = 'semua'; els.search.value = '';
    els.store.hidden = true;
    lastFocus = document.activeElement;
    root.hidden = false;
    requestAnimationFrame(() => root.classList.add('on'));
    if (state.detail) showList();
    refresh();
    els.panel.focus({ preventScroll: true });
  }

  function close() {
    if (!root || root.hidden) return;
    root.classList.remove('on');
    root.hidden = true;
    if (state.detail) showList();
    const cb = opts && opts.onClose;
    opts = null;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (_) { } }
    if (cb) cb();
  }

  // Selama katalog terbuka, tombol yang fokusnya di luar panel tidak diteruskan ke game
  // (Escape tetap menutup). Dipasang di fase capture agar mendahului handler game.
  ['keydown', 'keyup'].forEach(t => addEventListener(t, e => {
    if (!root || root.hidden || root.contains(e.target)) return;
    e.stopPropagation();
    if (t === 'keydown' && e.key === 'Escape') { if (state.detail) showList(); else close(); }
  }, true));

  global.UMKMKatalog = {
    load,
    onReady,
    boothOf: n => boothOf(data, n),
    buildEtalase,
    buildBooth,
    open,
    close,
    isOpen: () => !!root && !root.hidden
  };
})(window);
