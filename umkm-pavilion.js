/* ============================================================================
 * UmkmPavilion — Galeri UMKM & Pusat Oleh-Oleh Ketapang (3D Low-Poly Asset)
 * ============================================================================
 * Pendopo panggung kayu tradisional Melayu-Dayak berukuran besar & lega
 * untuk halaman kanan Museum Virtual Ketapang (Three.js r128).
 *
 * Fitur arsitektur & interior:
 * - Skala lapang (13.8 m x 8.4 m, tinggi puncak ~7.8 m) agar tampak megah
 *   dan nyaman dijelajahi tanpa kesan sempit.
 * - Mendukung orientasi miring (rotationY) lengkap dengan perhitungan kolisi
 *   & tangga berjalan (OBB ruang lokal) yang akurat.
 * - Fondasi tiang panggung kayu (umpak + balok sloof), lantai papan kayu
 *   hangat, serta 5 anak tangga kayu lebar di serambi depan.
 * - Tiang kayu gelap tinggi berukir Dayak-Melayu (aksen emas & hijau zamrud),
 *   pagar balkon kayu, kerawangan ukir, dan lisplang emas bergerigi.
 * - Atap limasan/pelana bertingkat merah khas Ketapang, gewel ukiran
 *   Melayu-Dayak, atap serambi pintu masuk, serta selembayung silang.
 * - Papan nama kayu "GALERI UMKM - PUSAT OLEH-OLEH" terpasang jelas di muka
 *   serambi pintu masuk agar terbaca baik dari kamera atas maupun pejalan kaki.
 * - 6 lentera gantung hangat + 3 lampu interior menerangi booth suvenir,
 *   keranjang anyaman rotan, dan rak kain tradisional warna-warni.
 * ============================================================================ */

(function (global) {
  'use strict';

  function createUmkmPavilion(THREE, options = {}) {
    const pos = options.position || { x: 18.0, y: 0, z: 18.0 };
    const rotationY = typeof options.rotationY === 'number' ? options.rotationY : -0.50;

    /* Dimensi utama pendopo (lebih besar, luas, dan tinggi) */
    const W = 13.8;          // lebar total (x: -6.9 .. +6.9)
    const D = 8.4;           // kedalaman total (z: -4.2 .. +4.2)
    const HW = W / 2;        // 6.9
    const HD = D / 2;        // 4.2
    const DECK_Y = 0.90;     // ketinggian lantai panggung (5 anak tangga x 0.18m)
    const POST_H = 3.55;     // tinggi tiang lega dari lantai ke balok atap
    const EAVE_Y = DECK_Y + POST_H; // 4.45
    const ENT_X = -3.0;      // pusat serambi pintu masuk (sisi depan-kiri)
    const ENT_W = 2.8;       // lebar bukaan tangga/pintu masuk (x: -4.4 .. -1.6)
    const STEPS = 5;
    const STAIR_D = 1.80;    // proyeksi tangga ke depan (5 x 0.36m, z: 4.20 .. 6.00)

    const root = new THREE.Group();
    root.name = 'galeri-umkm-ketapang';
    root.position.set(pos.x, pos.y || 0, pos.z);
    root.rotation.y = rotationY;

    /* ---------- Helper tekstur prosedural ---------- */
    function makeCanvasTex(w, h, draw, rx = 1, ry = 1) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      draw(ctx, w, h);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 4;
      return t;
    }

    function makeClampTex(w, h, draw) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      draw(ctx, w, h);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      t.anisotropy = 4;
      return t;
    }

    function rngFactory(seed0) {
      let s = seed0 >>> 0;
      return () => {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    /* ---------- Tekstur & Material Gaya Low-Poly Senja ---------- */
    const rand = rngFactory(912026);

    // 1. Kayu ulin gelap (tiang, balok, pagar, rangka)
    const darkWoodTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#52311c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const px = rand() * w;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(190,136,80,0.17)' : 'rgba(24,12,6,0.24)';
        ctx.lineWidth = 0.8 + rand() * 1.8;
        ctx.beginPath();
        for (let y = 0; y <= h; y += 16) {
          const ux = px + Math.sin(y * 0.018 + px) * 2.2;
          if (y === 0) ctx.moveTo(ux, y);
          else ctx.lineTo(ux, y);
        }
        ctx.stroke();
      }
    }, 1, 1);

    // 2. Lantai papan kayu hangat (beranda)
    const deckPlankTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#422614';
      ctx.fillRect(0, 0, w, h);
      const tones = ['#a46e42', '#99643a', '#ad7649', '#915e36', '#a16b3f', '#976239', '#a97246', '#946037'];
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        ctx.fillStyle = tones[r % tones.length];
        ctx.fillRect(0, y + 2, w, rh - 4);
        for (let g = 0; g < 16; g++) {
          ctx.strokeStyle = g % 3 === 0 ? 'rgba(242,198,136,0.17)' : 'rgba(52,28,14,0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          const gy = y + 5 + g * ((rh - 10) / 16);
          for (let x = 0; x <= w; x += 24) {
            const yy = gy + Math.sin(x * 0.025 + r + g) * 1.3;
            if (x === 0) ctx.moveTo(x, yy);
            else ctx.lineTo(x, yy);
          }
          ctx.stroke();
        }
        const jx = ((r * 173 + 96) % (w - 80)) + 40;
        ctx.fillStyle = '#402413';
        ctx.fillRect(jx, y + 2, 3, rh - 4);
        ctx.fillStyle = 'rgba(35,18,9,0.55)';
        ctx.beginPath();
        ctx.arc(jx - 9, y + 14, 2, 0, Math.PI * 2);
        ctx.arc(jx - 9, y + rh - 14, 2, 0, Math.PI * 2);
        ctx.arc(jx + 11, y + 14, 2, 0, Math.PI * 2);
        ctx.arc(jx + 11, y + rh - 14, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 4.0, 2.8);

    // 3. Sirap / genteng merah tua Ketapang
    const roofTileTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#6f1f1b';
      ctx.fillRect(0, 0, w, h);
      const rows = 12;
      const cols = 8;
      const rh = h / rows;
      const cw = w / cols;
      const reds = ['#982d26', '#8f2721', '#a1322a', '#87241e', '#942b24'];
      for (let r = 0; r < rows; r++) {
        const shift = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + shift;
          const y = r * rh;
          ctx.fillStyle = reds[(r * 3 + c + 12) % reds.length];
          ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
          ctx.fillStyle = 'rgba(238,136,100,0.17)';
          ctx.fillRect(x + 2, y + 2, cw - 4, 3);
          ctx.fillStyle = 'rgba(38,9,8,0.40)';
          ctx.fillRect(x, y + rh - 5, cw, 5);
        }
      }
    }, 4.0, 2.2);

    // 4. Panel ukir tiang masuk Dayak-Melayu (emas pada kayu gelap)
    const postCarveTex = makeClampTex(128, 512, (ctx, w, h) => {
      ctx.fillStyle = '#4a2a17';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#24130a';
      ctx.fillRect(0, 0, 12, h);
      ctx.fillRect(w - 12, 0, 12, h);
      ctx.strokeStyle = '#dfa838';
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 10, w - 28, h - 20);
      for (let y = 42; y < h - 26; y += 64) {
        ctx.strokeStyle = '#ebb846';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w / 2, y - 22);
        ctx.lineTo(w - 26, y);
        ctx.lineTo(w / 2, y + 22);
        ctx.lineTo(26, y);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = '#cf942a';
        ctx.beginPath();
        ctx.moveTo(w / 2, y - 11);
        ctx.lineTo(w / 2 + 11, y);
        ctx.lineTo(w / 2, y + 11);
        ctx.lineTo(w / 2 - 11, y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#226349';
        ctx.beginPath();
        ctx.arc(w / 2, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 5. Lisplang bergerigi emas (lambai-lambai)
    const scallopedEaveTex = makeCanvasTex(256, 96, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#2a180d';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillStyle = '#1f5e45';
      ctx.fillRect(0, 14, w, 10);
      const count = 4;
      const sw = w / count;
      for (let i = 0; i < count; i++) {
        const cx = i * sw + sw / 2;
        ctx.fillStyle = '#e8b842';
        ctx.beginPath();
        ctx.moveTo(i * sw + 3, 22);
        ctx.lineTo((i + 1) * sw - 3, 22);
        ctx.lineTo(cx, h - 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#754918';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#3b2112';
        ctx.beginPath();
        ctx.arc(cx, 44, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#205d44';
        ctx.beginPath();
        ctx.arc(cx, 62, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 1, 1);

    // 6. Kisi-kisi ukiran kayu bawah balok atap (kerawangan transparan)
    const fretworkTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#5c361c';
      ctx.lineWidth = 8;
      ctx.strokeRect(2, 4, w - 4, h - 8);
      for (let i = 0; i < 2; i++) {
        const ox = i * 128 + 64;
        ctx.strokeStyle = '#a3682e';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(ox - 28, 64, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ox + 28, 64, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#dca23a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ox - 54, 92);
        ctx.quadraticCurveTo(ox - 24, 18, ox, 64);
        ctx.quadraticCurveTo(ox + 24, 110, ox + 54, 36);
        ctx.stroke();
        ctx.fillStyle = '#e2ac42';
        ctx.beginPath();
        ctx.arc(ox, 64, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 1, 1);

    // 7. Ukiran gewel segitiga Dayak-Melayu
    const gableCarveTex = makeClampTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#3d2213';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,214,148,0.05)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(i * (w / 16), 0, w / 16 - 2, h);
      }
      ctx.strokeStyle = '#cf9438';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(20, h - 14);
      ctx.lineTo(w / 2, 18);
      ctx.lineTo(w - 20, h - 14);
      ctx.closePath();
      ctx.stroke();

      const drawScroll = (dir) => {
        ctx.save();
        ctx.translate(w / 2, 0);
        ctx.scale(dir, 1);
        ctx.strokeStyle = '#e7b44e';
        ctx.lineCap = 'round';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(0, 48);
        ctx.bezierCurveTo(38, 72, 28, 128, 62, 146);
        ctx.bezierCurveTo(96, 164, 128, 140, 152, 184);
        ctx.bezierCurveTo(168, 212, 134, 232, 108, 216);
        ctx.stroke();
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(14, 118);
        ctx.bezierCurveTo(44, 152, 24, 214, 74, 224);
        ctx.bezierCurveTo(100, 228, 96, 192, 72, 192);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(178, 216, 18, 0.2, Math.PI * 1.7);
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(38, 98, 14, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.restore();
      };
      drawScroll(1);
      drawScroll(-1);

      ctx.fillStyle = '#ecbe55';
      ctx.beginPath();
      ctx.moveTo(w / 2, 122);
      ctx.lineTo(w / 2 + 22, 166);
      ctx.lineTo(w / 2, 210);
      ctx.lineTo(w / 2 - 22, 166);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1f6146';
      ctx.beginPath();
      ctx.arc(w / 2, 166, 9, 0, Math.PI * 2);
      ctx.fill();
    });

    // 8. Papan nama kayu: "GALERI UMKM - PUSAT OLEH-OLEH"
    const signTex = makeClampTex(1024, 288, (ctx, w, h) => {
      const gr = ctx.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#5e3820');
      gr.addColorStop(0.5, '#4e2d18');
      gr.addColorStop(1, '#3d2211');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 45; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(240,185,110,0.07)' : 'rgba(18,9,4,0.12)';
        ctx.fillRect(0, i * (h / 45), w, 3);
      }

      ctx.strokeStyle = '#25130a';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, w - 14, h - 14);
      ctx.strokeStyle = '#e5b244';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.strokeStyle = '#216348';
      ctx.lineWidth = 3;
      ctx.strokeRect(30, 30, w - 60, h - 60);

      [[42, 42], [w - 42, 42], [42, h - 42], [w - 42, h - 42]].forEach(([px, py]) => {
        ctx.fillStyle = '#f2c864';
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(15, 7, 2, 0.9)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#ffe082';
      ctx.font = 'bold 80px Georgia, "Times New Roman", serif';
      ctx.fillText('GALERI UMKM -', w / 2, h * 0.35);
      ctx.font = 'bold 76px Georgia, "Times New Roman", serif';
      ctx.fillText('PUSAT OLEH-OLEH', w / 2, h * 0.69);
    });

    // 9. Tekstur anyaman rotan (bakul)
    const rattanTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#c49352';
      ctx.fillRect(0, 0, w, h);
      const step = 16;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const alt = ((x / step) + (y / step)) % 2 === 0;
          ctx.fillStyle = alt ? '#d7a965' : '#a4753d';
          ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
          ctx.strokeStyle = 'rgba(58,34,14,0.36)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
        }
      }
    }, 2, 2);

    // 10a. Motif kain Dayak Ketapang untuk rak kain (dipakai booth Alor Galeri)
    //      aso = sulur aso berjalin (batik Dayak), ikat = tenun ikat belah ketupat & kait,
    //      manik = sulaman manik hitam, enggang = burung enggang bergaya, rebung = pucuk rebung & sulur.
    const DAYAK_STYLES = (() => {
      const hem = (ctx, w, h, c1, c2) => {
        // tepi bawah: pita segitiga + rumbai
        ctx.fillStyle = c1; ctx.fillRect(0, h - 46, w, 6);
        for (let x = 0; x < w; x += 16) {
          ctx.fillStyle = (x / 16) % 2 ? c1 : c2;
          ctx.beginPath(); ctx.moveTo(x, h - 40); ctx.lineTo(x + 16, h - 40); ctx.lineTo(x + 8, h - 26); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = c1;
        for (let x = 2; x < w; x += 5) ctx.fillRect(x, h - 24, 2, 22);
        // tepi samping tipis
        ctx.fillRect(0, 0, 5, h - 46); ctx.fillRect(w - 5, 0, 5, h - 46);
      };
      const curl = (ctx, x0, y0, r, dir, rot) => {
        ctx.save(); ctx.translate(x0, y0); ctx.rotate(rot || 0); ctx.scale(dir, 1);
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(r * 0.7, -r * 0.1, r * 1.15, -r * 0.7, r * 0.8, -r * 1.05);
        ctx.bezierCurveTo(r * 0.5, -r * 1.25, r * 0.28, -r * 0.85, r * 0.55, -r * 0.72);
        ctx.stroke(); ctx.restore();
      };
      return {
        aso(ctx, w, h, bg, c1, c2) {
          ctx.lineCap = 'round';
          for (let row = 0; row < 3; row++) {
            const cy = 62 + row * 104;
            // jalinan pita lengkung bertitik
            ctx.strokeStyle = c1; ctx.lineWidth = 9;
            ctx.beginPath(); ctx.moveTo(0, cy - 52); ctx.bezierCurveTo(70, cy - 40, 60, cy + 40, w / 2, cy + 52); ctx.bezierCurveTo(w - 60, cy + 40, w - 70, cy - 40, w, cy - 52); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, cy + 52); ctx.bezierCurveTo(70, cy + 40, 60, cy - 40, w / 2, cy - 52); ctx.bezierCurveTo(w - 60, cy - 40, w - 70, cy + 40, w, cy + 52); ctx.stroke();
            // bunga bintang di tengah + sulur
            ctx.fillStyle = c1;
            for (let k = 0; k < 8; k++) {
              const a = k * Math.PI / 4, L = k % 2 ? 20 : 34, ww = k % 2 ? 6 : 9;
              ctx.save(); ctx.translate(w / 2, cy); ctx.rotate(a);
              ctx.beginPath(); ctx.moveTo(-ww, 0); ctx.quadraticCurveTo(0, -L * 0.7, 0, -L); ctx.quadraticCurveTo(0, -L * 0.7, ww, 0); ctx.closePath(); ctx.fill();
              ctx.restore();
            }
            ctx.beginPath(); ctx.arc(w / 2, cy, 12, 0, 7); ctx.fill();
            ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(w / 2, cy, 6, 0, 7); ctx.fill();
            ctx.strokeStyle = c1; ctx.lineWidth = 5;
            [0, Math.PI].forEach(r => { curl(ctx, w / 2, cy, 30, 1, r + 0.9); curl(ctx, w / 2, cy, 30, -1, r - 0.9); });
            // belah ketupat kecil di tepi
            [20, w - 20].forEach(cx => { ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 12); ctx.lineTo(cx - 8, cy); ctx.closePath(); ctx.fill(); });
          }
          hem(ctx, w, h, c1, c2);
        },
        ikat(ctx, w, h, bg, c1, c2) {
          for (let y = 30; y < h - 60; y += 56) {
            for (let x = 32; x < w; x += 64) {
              ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(x + 24, y); ctx.lineTo(x, y + 24); ctx.lineTo(x - 24, y); ctx.closePath(); ctx.fill();
              ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(x, y - 15); ctx.lineTo(x + 15, y); ctx.lineTo(x, y + 15); ctx.lineTo(x - 15, y); ctx.closePath(); ctx.fill();
              ctx.fillStyle = c2; ctx.fillRect(x - 4, y - 4, 8, 8);
              // kait kecil
              ctx.fillStyle = c1; ctx.fillRect(x + 26, y + 18, 10, 3); ctx.fillRect(x + 26, y + 12, 3, 8);
            }
          }
          // garis lungsin bergerigi khas ikat
          ctx.fillStyle = 'rgba(0,0,0,.12)';
          for (let x = 0; x < w; x += 3) ctx.fillRect(x, 0, 1, h - 46);
          hem(ctx, w, h, c1, c2);
        },
        manik(ctx, w, h, bg, c1, c2) {
          const cols = [c1, '#c8242c', c2, '#f4efe2'];
          ctx.lineCap = 'round';
          [[c2, 12], [c1, 6]].forEach(([c, lw]) => {
            ctx.strokeStyle = c; ctx.lineWidth = lw;
            ctx.beginPath(); ctx.moveTo(w / 2, 40); ctx.lineTo(w / 2, h - 80); ctx.stroke();
            [90, 170, 250].forEach((y, i) => { const r = i === 1 ? 50 : 40; curl(ctx, w / 2, y + r * 0.4, r, 1); curl(ctx, w / 2, y + r * 0.4, r, -1); });
          });
          [50, 135, 215, h - 92].forEach((y, i) => {
            ctx.fillStyle = cols[i % 4]; ctx.beginPath(); ctx.moveTo(w / 2, y - 12); ctx.lineTo(w / 2 + 9, y); ctx.lineTo(w / 2, y + 12); ctx.lineTo(w / 2 - 9, y); ctx.closePath(); ctx.fill();
          });
          // pita manik geometris
          for (let x = 0, i = 0; x < w; x += 16, i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(x + 4, 12, 8, 8); ctx.fillRect(x + 4, h - 62, 8, 8); }
          ctx.fillStyle = 'rgba(0,0,0,.25)';
          for (let y = 0; y < h; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < w; x += 4) ctx.fillRect(x, y, 1, 1);
          hem(ctx, w, h, c1, '#c8242c');
        },
        enggang(ctx, w, h, bg, c1, c2) {
          // burung enggang bergaya (kepala bertanduk, sayap sulur) berulang
          for (let i = 0; i < 2; i++) {
            const cy = 90 + i * 150, cx = w / 2;
            ctx.fillStyle = c1;
            ctx.beginPath(); ctx.ellipse(cx, cy + 10, 26, 34, 0, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(cx, cy - 34, 14, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx + 8, cy - 40); ctx.quadraticCurveTo(cx + 56, cy - 46, cx + 62, cy - 22); ctx.lineTo(cx + 10, cy - 28); ctx.closePath(); ctx.fill();
            ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(cx + 6, cy - 48); ctx.quadraticCurveTo(cx + 34, cy - 58, cx + 44, cy - 40); ctx.lineTo(cx + 8, cy - 42); ctx.closePath(); ctx.fill();
            ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx + 3, cy - 36, 3, 0, 7); ctx.fill();
            ctx.strokeStyle = c1; ctx.lineWidth = 6; ctx.lineCap = 'round';
            curl(ctx, cx - 20, cy, 46, -1, -0.3); curl(ctx, cx + 20, cy, 46, 1, 0.3);
            ctx.fillStyle = c2; for (let k = 0; k < 4; k++) ctx.fillRect(cx - 14 + k * 8, cy + 44, 4, 22);
          }
          hem(ctx, w, h, c1, c2);
        },
        rebung(ctx, w, h, bg, c1, c2) {
          // pucuk rebung bertingkat dengan sulur di tiap sisi
          for (let row = 0; row < 3; row++) {
            const y0 = 30 + row * 104;
            for (let x = 0; x < w; x += 64) {
              ctx.fillStyle = row % 2 ? c2 : c1;
              ctx.beginPath(); ctx.moveTo(x + 6, y0 + 90); ctx.lineTo(x + 32, y0); ctx.lineTo(x + 58, y0 + 90); ctx.closePath(); ctx.fill();
              ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(x + 18, y0 + 90); ctx.lineTo(x + 32, y0 + 36); ctx.lineTo(x + 46, y0 + 90); ctx.closePath(); ctx.fill();
              ctx.fillStyle = row % 2 ? c1 : c2;
              ctx.beginPath(); ctx.moveTo(x + 32, y0 + 58); ctx.lineTo(x + 38, y0 + 68); ctx.lineTo(x + 32, y0 + 78); ctx.lineTo(x + 26, y0 + 68); ctx.closePath(); ctx.fill();
            }
            ctx.fillStyle = c2; ctx.fillRect(0, y0 + 94, w, 4);
          }
          hem(ctx, w, h, c2, c1);
        }
      };
    })();

    // 10. Tekstur kain tradisional Ketapang (Pelangi, Songket, Tenun)
    function makeTextileMat(baseHex, pat1Hex, pat2Hex, style) {
      const t = makeClampTex(256, 384, (ctx, w, h) => {
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 6) {
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(0, y, w, 2);
        }
        if (DAYAK_STYLES[style]) {
          DAYAK_STYLES[style](ctx, w, h, baseHex, pat1Hex, pat2Hex);
        } else if (style === 'pelangi') {
          for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 4; col++) {
              const cx = col * 64 + 32;
              const cy = row * 64 + 32;
              ctx.strokeStyle = pat1Hex;
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(cx, cy - 22);
              ctx.lineTo(cx + 22, cy);
              ctx.lineTo(cx, cy + 22);
              ctx.lineTo(cx - 22, cy);
              ctx.closePath();
              ctx.stroke();
              ctx.fillStyle = pat2Hex;
              ctx.beginPath();
              ctx.arc(cx, cy, 8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (style === 'songket') {
          ctx.fillStyle = pat1Hex;
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 64 + 4, h - 18);
            ctx.lineTo(i * 64 + 32, h - 88);
            ctx.lineTo((i + 1) * 64 - 4, h - 18);
            ctx.closePath();
            ctx.fill();
          }
          for (let y = 40; y < h - 100; y += 54) {
            for (let x = 32; x < w; x += 64) {
              ctx.fillStyle = pat1Hex;
              ctx.fillRect(x - 10, y - 10, 20, 20);
              ctx.fillStyle = pat2Hex;
              ctx.beginPath();
              ctx.arc(x, y, 5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else {
          for (let y = 24; y < h - 20; y += 44) {
            ctx.fillStyle = pat1Hex;
            ctx.fillRect(0, y, w, 12);
            ctx.fillStyle = pat2Hex;
            for (let x = 16; x < w; x += 32) {
              ctx.beginPath();
              ctx.moveTo(x, y - 10);
              ctx.lineTo(x + 12, y + 6);
              ctx.lineTo(x, y + 22);
              ctx.lineTo(x - 12, y + 6);
              ctx.closePath();
              ctx.fill();
            }
          }
        }
        if (!DAYAK_STYLES[style]) {
          ctx.strokeStyle = '#eec252';
          ctx.lineWidth = 8;
          ctx.strokeRect(4, 4, w - 8, h - 8);
        }
      });
      return new THREE.MeshLambertMaterial({ map: t, emissive: 0x1a120a, side: THREE.DoubleSide });
    }

    const M_WOOD = new THREE.MeshLambertMaterial({ map: darkWoodTex });
    const M_WOOD_DARK = new THREE.MeshLambertMaterial({ color: 0x3b2112 });
    const M_WOOD_MID = new THREE.MeshLambertMaterial({ color: 0x6f4225 });
    const M_WOOD_LIGHT = new THREE.MeshLambertMaterial({ color: 0x9c673d });
    const M_DECK = new THREE.MeshLambertMaterial({ map: deckPlankTex });
    const M_ROOF = new THREE.MeshLambertMaterial({ map: roofTileTex, side: THREE.DoubleSide });
    const M_GOLD = new THREE.MeshLambertMaterial({ color: 0xe4ae36 });
    const M_EMERALD = new THREE.MeshLambertMaterial({ color: 0x1e6649 });
    const M_STONE = new THREE.MeshLambertMaterial({ color: 0x5c5348 });
    const M_IRON = new THREE.MeshLambertMaterial({ color: 0x262425 });
    const M_POST_CARVE = new THREE.MeshLambertMaterial({ map: postCarveTex });
    const M_GABLE = new THREE.MeshLambertMaterial({ map: gableCarveTex, side: THREE.DoubleSide });
    const M_SIGN = new THREE.MeshLambertMaterial({ map: signTex, emissive: 0x38230a });
    const M_RATTAN = new THREE.MeshLambertMaterial({ map: rattanTex });
    const M_LANTERN_CORE = new THREE.MeshBasicMaterial({ color: 0xffeba8 });

    /* ---------- Helper pembuatan mesh ringkas ---------- */
    function addBox(w, h, d, m, x, y, z, parent = root, castShadow = true) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    function addCyl(rt, rb, h, seg, m, x, y, z, parent = root, castShadow = true) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    /* ---------- 1. FONDASI PANGGUNG, TIANG KOLONG & LANTAI KAYU ---------- */
    // 6 garis tiang sepanjang X (bukaan masuk: -4.4 .. -1.6)
    const xPosts = [-HW, -4.4, -1.6, 1.25, 4.1, HW];
    // 4 garis tiang sepanjang Z
    const zPosts = [-HD, -1.4, 1.4, HD];

    xPosts.forEach((px, xi) => {
      zPosts.forEach((pz, zi) => {
        const isPerimeter = xi === 0 || xi === xPosts.length - 1 || zi === 0 || zi === zPosts.length - 1;
        if (!isPerimeter && (xi % 2 === 1)) return;
        addBox(0.48, 0.18, 0.48, M_STONE, px, 0.09, pz, root, false);
        addBox(0.34, DECK_Y - 0.16, 0.34, M_WOOD_DARK, px, 0.16 + (DECK_Y - 0.16) / 2, pz, root, true);
      });
    });

    // Balok sloof penghubung kolong
    addBox(W + 0.22, 0.22, 0.26, M_WOOD_DARK, 0, DECK_Y - 0.25, HD, root, false);
    addBox(W + 0.22, 0.22, 0.26, M_WOOD_DARK, 0, DECK_Y - 0.25, -HD, root, false);
    addBox(0.26, 0.22, D + 0.22, M_WOOD_DARK, -HW, DECK_Y - 0.25, 0, root, false);
    addBox(0.26, 0.22, D + 0.22, M_WOOD_DARK, HW, DECK_Y - 0.25, 0, root, false);

    // Lantai papan kayu utama (deck)
    const deckMesh = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.32, 0.18, D + 0.32),
      [M_WOOD_DARK, M_WOOD_DARK, M_DECK, M_WOOD_DARK, M_WOOD_DARK, M_WOOD_DARK]
    );
    deckMesh.position.set(0, DECK_Y - 0.09, 0);
    deckMesh.receiveShadow = true;
    deckMesh.castShadow = true;
    root.add(deckMesh);

    // Lis bingkai lantai
    addBox(W + 0.40, 0.09, 0.09, M_WOOD_MID, 0, DECK_Y - 0.045, HD + 0.17, root, false);
    addBox(W + 0.40, 0.09, 0.09, M_WOOD_MID, 0, DECK_Y - 0.045, -HD - 0.17, root, false);
    addBox(0.09, 0.09, D + 0.40, M_WOOD_MID, -HW - 0.17, DECK_Y - 0.045, 0, root, false);
    addBox(0.09, 0.09, D + 0.40, M_WOOD_MID, HW + 0.17, DECK_Y - 0.045, 0, root, false);

    /* ---------- 2. TANGGA MASUK KAYU (5 ANAK TANGGA LEBAR) ---------- */
    const stepH = DECK_Y / STEPS;   // 0.18m
    const stepD = STAIR_D / STEPS;  // 0.36m
    for (let i = 0; i < STEPS; i++) {
      const h = DECK_Y - i * stepH;
      const zCenter = HD + 0.14 + i * stepD + stepD / 2;
      addBox(ENT_W - 0.08, h - 0.04, stepD - 0.02, M_WOOD_DARK, ENT_X, (h - 0.04) / 2, zCenter, root, true);
      addBox(ENT_W + 0.04, 0.065, stepD + 0.05, M_WOOD_LIGHT, ENT_X, h - 0.03, zCenter + 0.02, root, true);
    }

    const stairSlope = Math.atan2(DECK_Y, STAIR_D);
    const stairLen = Math.hypot(DECK_Y, STAIR_D);
    [-1, 1].forEach((side) => {
      const sx = ENT_X + side * (ENT_W / 2 + 0.05);
      const zFoot = HD + STAIR_D + 0.18;
      addBox(0.32, 0.16, 0.32, M_STONE, sx, 0.08, zFoot, root, false);
      addBox(0.22, 1.08, 0.22, M_WOOD, sx, 0.62, zFoot, root, true);
      addBox(0.26, 0.055, 0.26, M_EMERALD, sx, 0.32, zFoot, root, false);
      addBox(0.27, 0.055, 0.27, M_GOLD, sx, 0.38, zFoot, root, false);
      addBox(0.28, 0.08, 0.28, M_WOOD_DARK, sx, 1.18, zFoot, root, false);

      const stringer = addBox(0.12, 0.26, stairLen + 0.18, M_WOOD_DARK, sx, DECK_Y * 0.45, HD + 0.16 + STAIR_D / 2, root, true);
      stringer.rotation.x = stairSlope;
      const rail = addBox(0.11, 0.09, stairLen + 0.14, M_WOOD_MID, sx, DECK_Y * 0.5 + 0.88, HD + 0.16 + STAIR_D / 2, root, true);
      rail.rotation.x = stairSlope;
      for (let k = 1; k <= 4; k++) {
        const frac = k / 5;
        const bz = HD + 0.16 + frac * STAIR_D;
        const by = DECK_Y * (1 - frac);
        addBox(0.06, 0.86, 0.06, M_WOOD, sx, by + 0.43, bz, root, false);
      }
    });

    /* ---------- 3. TIANG PENDOPO TINGGI BERUKIR & PAGAR BALKON ---------- */
    function buildColumn(px, pz, isEntrancePost = false) {
      addBox(0.28, POST_H, 0.28, M_WOOD, px, DECK_Y + POST_H / 2, pz, root, true);
      addBox(0.36, 0.22, 0.36, M_WOOD_DARK, px, DECK_Y + 0.11, pz, root, false);
      addBox(0.33, 0.055, 0.33, M_EMERALD, px, DECK_Y + 0.24, pz, root, false);
      addBox(0.32, 0.05, 0.32, M_GOLD, px, DECK_Y + 0.295, pz, root, false);
      addBox(0.36, 0.12, 0.36, M_WOOD_DARK, px, EAVE_Y - 0.09, pz, root, false);
      addBox(0.32, 0.05, 0.32, M_GOLD, px, EAVE_Y - 0.17, pz, root, false);

      if (isEntrancePost) {
        const panelFront = new THREE.Mesh(new THREE.PlaneGeometry(0.23, POST_H - 0.58), M_POST_CARVE);
        panelFront.position.set(px, DECK_Y + POST_H / 2 + 0.05, pz + 0.146);
        root.add(panelFront);
        const panelBack = new THREE.Mesh(new THREE.PlaneGeometry(0.23, POST_H - 0.58), M_POST_CARVE);
        panelBack.position.set(px, DECK_Y + POST_H / 2 + 0.05, pz - 0.146);
        panelBack.rotation.y = Math.PI;
        root.add(panelBack);
      }
    }

    xPosts.forEach((px, xi) => {
      const isEnt = (xi === 1 || xi === 2);
      buildColumn(px, HD, isEnt);
      buildColumn(px, -HD, false);
    });
    [-1.4, 1.4].forEach((pz) => {
      buildColumn(-HW, pz, false);
      buildColumn(HW, pz, false);
    });

    function buildRailing(x1, z1, x2, z2) {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz) - 0.26;
      if (len <= 0.1) return;
      const mx = (x1 + x2) / 2;
      const mz = (z1 + z2) / 2;
      const ry = -Math.atan2(dz, dx);
      const rg = new THREE.Group();
      rg.position.set(mx, DECK_Y, mz);
      rg.rotation.y = ry;
      root.add(rg);

      addBox(len, 0.10, 0.15, M_WOOD_MID, 0, 1.00, 0, rg, true);
      addBox(len, 0.04, 0.165, M_WOOD_DARK, 0, 0.93, 0, rg, false);
      addBox(len, 0.10, 0.13, M_WOOD_DARK, 0, 0.15, 0, rg, true);
      const count = Math.max(4, Math.round(len / 0.26));
      for (let i = 1; i < count; i++) {
        const bx = -len / 2 + (i * len) / count;
        addBox(0.06, 0.80, 0.06, M_WOOD, bx, 0.56, 0, rg, false);
      }
    }

    for (let i = 0; i < xPosts.length - 1; i++) {
      if (i !== 1) buildRailing(xPosts[i], HD, xPosts[i + 1], HD);
      buildRailing(xPosts[i], -HD, xPosts[i + 1], -HD);
    }
    for (let j = 0; j < zPosts.length - 1; j++) {
      buildRailing(-HW, zPosts[j], -HW, zPosts[j + 1]);
      buildRailing(HW, zPosts[j], HW, zPosts[j + 1]);
    }

    /* ---------- 4. BALOK RING ATAS, KERAWANGAN UKIR & LISPLANG EMAS ---------- */
    addBox(W + 0.36, 0.26, 0.30, M_WOOD_DARK, 0, EAVE_Y + 0.04, HD, root, true);
    addBox(W + 0.36, 0.26, 0.30, M_WOOD_DARK, 0, EAVE_Y + 0.04, -HD, root, true);
    addBox(0.30, 0.26, D + 0.36, M_WOOD_DARK, -HW, EAVE_Y + 0.04, 0, root, true);
    addBox(0.30, 0.26, D + 0.36, M_WOOD_DARK, HW, EAVE_Y + 0.04, 0, root, true);

    [-4.4, -1.6, 1.25, 4.1].forEach((bx) => {
      addBox(0.20, 0.22, D, M_WOOD_DARK, bx, EAVE_Y + 0.02, 0, root, false);
    });

    function addFretStrip(len, rx, x, y, z, ry) {
      const t = fretworkTex.clone();
      t.needsUpdate = true;
      t.repeat.set(rx, 1);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(len, 0.52),
        new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide })
      );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      root.add(m);
    }
    addFretStrip(2.35, 1.8, (-HW + -4.4) / 2, EAVE_Y - 0.32, HD, 0);
    addFretStrip(8.35, 6, (-1.6 + HW) / 2, EAVE_Y - 0.32, HD, 0);
    addFretStrip(W - 0.25, 10, 0, EAVE_Y - 0.32, -HD, Math.PI);
    addFretStrip(D - 0.25, 6, -HW, EAVE_Y - 0.32, 0, -Math.PI / 2);
    addFretStrip(D - 0.25, 6, HW, EAVE_Y - 0.32, 0, Math.PI / 2);

    /* ---------- 5. ATAP BERTINGKAT MERAH KHAS KETAPANG ---------- */
    const EAVE_OV = 0.96;        // overhang tritisan bawah
    const LOW_X = HW + EAVE_OV;  // 7.86
    const LOW_Z = HD + EAVE_OV;  // 5.16
    const LOW_Y = EAVE_Y - 0.10; // 4.35
    const MID_X = 6.25;          // batas kaki atap utama atas
    const MID_Z = 3.20;          // kedalaman setengah atap utama atas
    const MID_Y = 5.42;          // sambungan atap tingkat 1 -> tingkat 2
    const RIDGE_Y = 7.78;        // puncak bubungan utama (tinggi & megah!)
    const PORT_W = 2.15;         // setengah lebar atap portico (total 4.3m)

    function addRoofQuad(p0, p1, p2, p3, tileU, tileV) {
      const geo = new THREE.BufferGeometry();
      const verts = new Float32Array([
        p0[0], p0[1], p0[2],
        p1[0], p1[1], p1[2],
        p2[0], p2[1], p2[2],
        p3[0], p3[1], p3[2]
      ]);
      const uvs = new Float32Array([
        0, 0,
        tileU, 0,
        tileU, tileV,
        0, tileV
      ]);
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, M_ROOF);
      m.castShadow = true;
      m.receiveShadow = true;
      root.add(m);
      return m;
    }

    // Tingkat 1: 4 sisi tritisan limasan yang landai melingkupi beranda
    addRoofQuad([-LOW_X, LOW_Y, LOW_Z], [LOW_X, LOW_Y, LOW_Z], [MID_X, MID_Y, MID_Z], [-MID_X, MID_Y, MID_Z], 2.8, 0.8);
    addRoofQuad([LOW_X, LOW_Y, -LOW_Z], [-LOW_X, LOW_Y, -LOW_Z], [-MID_X, MID_Y, -MID_Z], [MID_X, MID_Y, -MID_Z], 2.8, 0.8);
    addRoofQuad([LOW_X, LOW_Y, LOW_Z], [LOW_X, LOW_Y, -LOW_Z], [MID_X, MID_Y, -MID_Z], [MID_X, MID_Y, MID_Z], 1.8, 0.8);
    addRoofQuad([-LOW_X, LOW_Y, -LOW_Z], [-LOW_X, LOW_Y, LOW_Z], [-MID_X, MID_Y, MID_Z], [-MID_X, MID_Y, -MID_Z], 1.8, 0.8);

    // Papan lis tepi tritisan bawah (sisi depan terbelah di bukaan atap portico)
    const portLeftX = ENT_X - PORT_W;
    const portRightX = ENT_X + PORT_W;
    const frontLeftLen = Math.max(0.1, portLeftX - (-LOW_X));
    const frontRightLen = Math.max(0.1, LOW_X - portRightX);
    addBox(frontLeftLen + 0.1, 0.16, 0.14, M_WOOD_DARK, (-LOW_X + portLeftX) / 2, LOW_Y - 0.03, LOW_Z, root, false);
    addBox(frontRightLen + 0.1, 0.16, 0.14, M_WOOD_DARK, (portRightX + LOW_X) / 2, LOW_Y - 0.03, LOW_Z, root, false);
    addBox(LOW_X * 2 + 0.18, 0.16, 0.14, M_WOOD_DARK, 0, LOW_Y - 0.03, -LOW_Z, root, false);
    addBox(0.14, 0.16, LOW_Z * 2 + 0.18, M_WOOD_DARK, -LOW_X, LOW_Y - 0.03, 0, root, false);
    addBox(0.14, 0.16, LOW_Z * 2 + 0.18, M_WOOD_DARK, LOW_X, LOW_Y - 0.03, 0, root, false);

    function addBeamBetween(a, b, thickness, mat) {
      const va = new THREE.Vector3(...a);
      const vb = new THREE.Vector3(...b);
      const dir = vb.clone().sub(va);
      const len = dir.length();
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(thickness, thickness, len), mat);
      mesh.position.copy(va).add(vb).multiplyScalar(0.5);
      mesh.lookAt(vb);
      mesh.castShadow = true;
      root.add(mesh);
      return mesh;
    }
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => {
      addBeamBetween([sx * LOW_X, LOW_Y + 0.04, sz * LOW_Z], [sx * MID_X, MID_Y + 0.04, sz * MID_Z], 0.17, M_WOOD_DARK);
    });

    function addEaveTrimStrip(len, rx, x, y, z, ry) {
      const t = scallopedEaveTex.clone();
      t.needsUpdate = true;
      t.repeat.set(rx, 1);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(len, 0.40),
        new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide })
      );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      root.add(m);
    }
    addEaveTrimStrip(frontLeftLen, Math.max(1, Math.round(frontLeftLen * 1.1)), (-LOW_X + portLeftX) / 2, LOW_Y - 0.23, LOW_Z + 0.05, 0);
    addEaveTrimStrip(frontRightLen, Math.max(1, Math.round(frontRightLen * 1.1)), (portRightX + LOW_X) / 2, LOW_Y - 0.23, LOW_Z + 0.05, 0);
    addEaveTrimStrip(LOW_X * 2, 16, 0, LOW_Y - 0.23, -LOW_Z - 0.05, Math.PI);
    addEaveTrimStrip(LOW_Z * 2, 10, -LOW_X - 0.05, LOW_Y - 0.23, 0, -Math.PI / 2);
    addEaveTrimStrip(LOW_Z * 2, 10, LOW_X + 0.05, LOW_Y - 0.23, 0, Math.PI / 2);

    // Langit-langit plafon kayu di bawah atap
    addBox(W + 1.0, 0.09, D + 1.0, M_WOOD_DARK, 0, EAVE_Y + 0.18, 0, root, false);

    // Tingkat 2: Atap pelana utama yang curam dengan gewel ukiran Melayu-Dayak
    const UPPER_OV = 0.28;
    const UX = MID_X + UPPER_OV; // 6.53
    const UZ = MID_Z + 0.22;     // 3.42
    const UY = MID_Y - 0.09;     // 5.33
    addRoofQuad([-UX, UY, UZ], [UX, UY, UZ], [UX, RIDGE_Y, 0], [-UX, RIDGE_Y, 0], 2.6, 1.35);
    addRoofQuad([UX, UY, -UZ], [-UX, UY, -UZ], [-UX, RIDGE_Y, 0], [UX, RIDGE_Y, 0], 2.6, 1.35);
    addBox(UX * 2 + 0.22, 0.26, 0.30, M_WOOD_DARK, 0, RIDGE_Y + 0.07, 0, root, true);
    addBox(UX * 2 + 0.26, 0.07, 0.34, M_GOLD, 0, RIDGE_Y + 0.19, 0, root, false);

    function buildGableTriangle(halfBase, height, mat) {
      const geo = new THREE.BufferGeometry();
      const verts = new Float32Array([
        -halfBase, 0, 0,
        halfBase, 0, 0,
        0, height, 0
      ]);
      const uvs = new Float32Array([
        0, 0,
        1, 0,
        0.5, 1
      ]);
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex([0, 1, 2]);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }

    [-1, 1].forEach((side) => {
      const gx = side * MID_X;
      const gMesh = buildGableTriangle(MID_Z, RIDGE_Y - MID_Y + 0.05, M_GABLE);
      gMesh.position.set(gx, MID_Y - 0.02, 0);
      gMesh.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(gMesh);

      addBeamBetween([side * UX, UY, UZ], [side * UX, RIDGE_Y + 0.06, 0], 0.18, M_WOOD_DARK);
      addBeamBetween([side * UX, UY, -UZ], [side * UX, RIDGE_Y + 0.06, 0], 0.18, M_WOOD_DARK);
      addBox(0.20, 0.18, MID_Z * 2 + 0.22, M_WOOD_DARK, gx, MID_Y - 0.04, 0, root, false);
    });

    /* ---------- 6. SERAMBI ATAP PINTU MASUK (PORTICO GABLE) ---------- */
    const PORT_Z0 = 2.05;
    const PORT_Z1 = LOW_Z + 0.45; // 5.61
    const PORT_EAVE_Y = LOW_Y + 0.10; // 4.45
    const PORT_PEAK_Y = 6.38;

    addRoofQuad([ENT_X - PORT_W, PORT_EAVE_Y, PORT_Z1], [ENT_X - PORT_W, PORT_EAVE_Y, PORT_Z0], [ENT_X, PORT_PEAK_Y, PORT_Z0], [ENT_X, PORT_PEAK_Y, PORT_Z1], 0.95, 0.85);
    addRoofQuad([ENT_X + PORT_W, PORT_EAVE_Y, PORT_Z0], [ENT_X + PORT_W, PORT_EAVE_Y, PORT_Z1], [ENT_X, PORT_PEAK_Y, PORT_Z1], [ENT_X, PORT_PEAK_Y, PORT_Z0], 0.95, 0.85);
    addBox(0.24, 0.22, PORT_Z1 - PORT_Z0 + 0.20, M_WOOD_DARK, ENT_X, PORT_PEAK_Y + 0.05, (PORT_Z0 + PORT_Z1) / 2, root, true);
    addBeamBetween([ENT_X - PORT_W, PORT_EAVE_Y, PORT_Z1], [ENT_X, PORT_PEAK_Y + 0.05, PORT_Z1], 0.17, M_WOOD_DARK);
    addBeamBetween([ENT_X + PORT_W, PORT_EAVE_Y, PORT_Z1], [ENT_X, PORT_PEAK_Y + 0.05, PORT_Z1], 0.17, M_WOOD_DARK);

    const portGable = buildGableTriangle(PORT_W - 0.14, PORT_PEAK_Y - PORT_EAVE_Y - 0.02, M_GABLE);
    portGable.position.set(ENT_X, PORT_EAVE_Y + 0.02, PORT_Z1 - 0.14);
    root.add(portGable);

    addBox(PORT_W * 2 - 0.04, 0.16, 0.20, M_WOOD_DARK, ENT_X, PORT_EAVE_Y + 0.02, PORT_Z1 - 0.14, root, false);
    addEaveTrimStrip(PORT_Z1 - LOW_Z + 0.45, 2, ENT_X - PORT_W - 0.03, PORT_EAVE_Y - 0.18, (LOW_Z + PORT_Z1) / 2 - 0.15, -Math.PI / 2);
    addEaveTrimStrip(PORT_Z1 - LOW_Z + 0.45, 2, ENT_X + PORT_W + 0.03, PORT_EAVE_Y - 0.18, (LOW_Z + PORT_Z1) / 2 - 0.15, Math.PI / 2);

    /* ---------- 7. ORNAMEN PUNCAK ATAP (SELEMBAYUNG SILANG) ---------- */
    function buildSelembayung(scale = 1) {
      const sg = new THREE.Group();
      [-1, 1].forEach((side) => {
        const arm = new THREE.Group();
        arm.rotation.z = -side * 0.56;
        addBox(0.15 * scale, 1.05 * scale, 0.09 * scale, M_WOOD_MID, 0, 0.42 * scale, 0, arm, false);
        addBox(0.22 * scale, 0.26 * scale, 0.08 * scale, M_GOLD, side * 0.06 * scale, 0.74 * scale, 0, arm, false);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.38 * scale, 4), M_WOOD_MID);
        tip.position.set(side * 0.03 * scale, 1.02 * scale, 0);
        tip.rotation.y = Math.PI / 4;
        arm.add(tip);
        for (let k = 0; k < 3; k++) {
          const notch = addBox(0.11 * scale, 0.11 * scale, 0.07 * scale, M_GOLD, side * 0.12 * scale, (0.32 + k * 0.20) * scale, 0, arm, false);
          notch.rotation.z = side * 0.6;
        }
        sg.add(arm);
      });
      addBox(0.20 * scale, 0.26 * scale, 0.14 * scale, M_WOOD_DARK, 0, 0.12 * scale, 0, sg, false);
      return sg;
    }

    const finL = buildSelembayung(1.12);
    finL.position.set(-UX + 0.05, RIDGE_Y + 0.08, 0);
    finL.rotation.y = Math.PI / 2;
    root.add(finL);

    const finR = buildSelembayung(1.12);
    finR.position.set(UX - 0.05, RIDGE_Y + 0.08, 0);
    finR.rotation.y = Math.PI / 2;
    root.add(finR);

    const finFront = buildSelembayung(0.88);
    finFront.position.set(ENT_X, PORT_PEAK_Y + 0.06, PORT_Z1 - 0.05);
    root.add(finFront);

    /* ---------- 8. PAPAN NAMA KAYU "GALERI UMKM - PUSAT OLEH-OLEH" ---------- */
    // Dipasang tepat di muka serambi pintu masuk di bawah gewel agar 100% terbaca dari atas maupun bawah
    const signGroup = new THREE.Group();
    signGroup.position.set(ENT_X, PORT_EAVE_Y - 0.42, PORT_Z1 - 0.24);
    root.add(signGroup);
    addBox(3.48, 0.94, 0.14, M_WOOD_DARK, 0, 0, -0.02, signGroup, true);
    const signFront = new THREE.Mesh(new THREE.PlaneGeometry(3.34, 0.84), M_SIGN);
    signFront.position.set(0, 0, 0.055);
    signGroup.add(signFront);
    const signBack = new THREE.Mesh(new THREE.PlaneGeometry(3.34, 0.84), M_WOOD);
    signBack.position.set(0, 0, -0.095);
    signBack.rotation.y = Math.PI;
    signGroup.add(signBack);
    [-1.25, 1.25].forEach((kx) => {
      addBox(0.06, 0.28, 0.06, M_IRON, kx, 0.56, -0.02, signGroup, false);
    });

    /* ---------- 9. LENTERA GANTUNG & PENCAHAYAAN SENJA HANGAT ---------- */
    const lanternSprites = [];
    const glowTex = makeClampTex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255, 228, 148, 1)');
      g.addColorStop(0.28, 'rgba(255, 190, 90, 0.56)');
      g.addColorStop(0.68, 'rgba(255, 152, 60, 0.16)');
      g.addColorStop(1, 'rgba(255, 140, 50, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    function addLantern(lx, ly, lz, bx, bz) {
      const lg = new THREE.Group();
      lg.position.set(lx, ly, lz);
      root.add(lg);
      addBox(Math.abs(bx) + 0.06, 0.045, Math.abs(bz) + 0.06, M_IRON, -bx * 0.5, 0.26, -bz * 0.5, lg, false);
      addCyl(0.018, 0.018, 0.22, 6, M_IRON, 0, 0.16, 0, lg, false);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 4), M_WOOD_DARK);
      cap.position.set(0, 0.06, 0);
      cap.rotation.y = Math.PI / 4;
      lg.add(cap);
      addBox(0.22, 0.30, 0.22, M_LANTERN_CORE, 0, -0.12, 0, lg, false);
      [[-0.11, -0.11], [0.11, -0.11], [-0.11, 0.11], [0.11, 0.11]].forEach(([cx, cz]) => {
        addBox(0.03, 0.32, 0.03, M_WOOD_DARK, cx, -0.12, cz, lg, false);
      });
      addBox(0.26, 0.05, 0.26, M_WOOD_DARK, 0, -0.28, 0, lg, false);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0.86,
        fog: false
      }));
      sp.scale.set(2.6, 2.6, 1);
      sp.position.set(0, -0.12, 0);
      lg.add(sp);
      lanternSprites.push(sp);
    }

    addLantern(-HW - 0.26, EAVE_Y - 0.68, HD + 0.20, -0.26, 0.20);
    addLantern(HW + 0.26, EAVE_Y - 0.68, HD + 0.20, 0.26, 0.20);
    addLantern(-HW - 0.26, EAVE_Y - 0.68, -HD - 0.20, -0.26, -0.20);
    addLantern(HW + 0.26, EAVE_Y - 0.68, -HD - 0.20, 0.26, -0.20);
    addLantern(-4.4 - 0.12, EAVE_Y - 0.74, HD + 0.30, -0.12, 0.30);
    addLantern(-1.6 + 0.12, EAVE_Y - 0.74, HD + 0.30, 0.12, 0.30);

    // 3 lampu PointLight hangat menerangi seluruh interior lapang & kain pajangan
    const warmLight1 = new THREE.PointLight(0xffbe62, 1.25, 16, 1.4);
    warmLight1.position.set(-3.4, EAVE_Y - 0.65, 0.6);
    root.add(warmLight1);

    const warmLight2 = new THREE.PointLight(0xffb958, 1.25, 16, 1.4);
    warmLight2.position.set(0.8, EAVE_Y - 0.65, 0.2);
    root.add(warmLight2);

    const warmLight3 = new THREE.PointLight(0xffb452, 1.20, 15, 1.4);
    warmLight3.position.set(4.5, EAVE_Y - 0.65, 0.2);
    root.add(warmLight3);

    /* ---------- 10. INTERIOR LAPANG: BOOTH, KAIN, ANYAMAN & SUVENIR ---------- */
    const interiorObstacles = []; // [localX, localZ, radius]

    const M_SOUVENIR = [
      new THREE.MeshLambertMaterial({ color: 0xd13c31 }),
      new THREE.MeshLambertMaterial({ color: 0xecb83d }),
      new THREE.MeshLambertMaterial({ color: 0x267e5b }),
      new THREE.MeshLambertMaterial({ color: 0xf2e6cc }),
      new THREE.MeshLambertMaterial({ color: 0x993e62 }),
      new THREE.MeshLambertMaterial({ color: 0x306796 })
    ];
    const M_CLOTH_RUNNER = new THREE.MeshLambertMaterial({ color: 0xa43028 });

    function buildBooth(bx, bz, bw, bd, ry = 0, style = 'souvenir') {
      const bg = new THREE.Group();
      bg.position.set(bx, DECK_Y, bz);
      bg.rotation.y = ry;
      root.add(bg);

      const h = 0.88;
      addBox(bw, h - 0.08, bd, M_WOOD_MID, 0, (h - 0.08) / 2 + 0.04, 0, bg, true);
      addBox(bw + 0.10, 0.09, bd + 0.10, M_WOOD_LIGHT, 0, h, 0, bg, true);
      addBox(bw + 0.05, 0.09, bd + 0.05, M_WOOD_DARK, 0, 0.045, 0, bg, false);
      addBox(bw * 0.48, 0.018, bd + 0.14, M_CLOTH_RUNNER, 0, h + 0.048, 0, bg, false);
      addBox(bw * 0.48, 0.38, 0.018, M_CLOTH_RUNNER, 0, h - 0.14, bd / 2 + 0.065, bg, false);

      // Barang pajangan dikelompokkan agar bisa diganti kartu produk katalog
      const dg = new THREE.Group();
      dg.name = 'booth-decor';
      bg.add(dg);

      if (style === 'souvenir') {
        const cols = Math.max(3, Math.floor(bw / 0.42));
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < cols; c++) {
            const px = -bw / 2 + 0.28 + c * ((bw - 0.56) / Math.max(1, cols - 1));
            const pz = (r === 0 ? -0.22 : 0.22) * (bd > 0.85 ? 1 : 0.65);
            const matIdx = (c + r * 2) % M_SOUVENIR.length;
            if ((c + r) % 3 === 0) {
              addBox(0.28, 0.18, 0.24, M_SOUVENIR[matIdx], px, h + 0.135, pz, dg, false);
              addBox(0.29, 0.035, 0.05, M_GOLD, px, h + 0.23, pz, dg, false);
            } else if ((c + r) % 3 === 1) {
              addCyl(0.095, 0.095, 0.24, 8, M_SOUVENIR[matIdx], px, h + 0.165, pz, dg, false);
              addCyl(0.075, 0.075, 0.045, 8, M_GOLD, px, h + 0.295, pz, dg, false);
            } else {
              addBox(0.30, 0.08, 0.25, M_SOUVENIR[matIdx], px, h + 0.085, pz, dg, false);
              addBox(0.27, 0.07, 0.22, M_SOUVENIR[(matIdx + 2) % M_SOUVENIR.length], px, h + 0.16, pz, dg, false);
            }
          }
        }
      } else if (style === 'craft') {
        addCyl(0.34, 0.29, 0.07, 10, M_RATTAN, -bw * 0.28, h + 0.08, 0, dg, false);
        addCyl(0.13, 0.18, 0.34, 10, M_SOUVENIR[3], -bw * 0.28, h + 0.26, 0, dg, false);
        addCyl(0.17, 0.13, 0.26, 10, M_RATTAN, 0, h + 0.17, -0.05, dg, false);
        addBox(0.36, 0.22, 0.28, M_SOUVENIR[1], bw * 0.28, h + 0.15, 0.04, dg, false);
        addBox(0.30, 0.14, 0.24, M_SOUVENIR[0], bw * 0.28, h + 0.33, 0.04, dg, false);
      }

      const rad = Math.max(0.50, Math.min(bw, bd) * 0.56);
      const pts = bw > 1.7 ? [-bw * 0.32, 0, bw * 0.32] : [0];
      pts.forEach((ox) => {
        const wx = bx + Math.cos(-ry) * ox;
        const wz = bz + Math.sin(-ry) * ox;
        interiorObstacles.push([wx, wz, rad]);
      });
      return { group: bg, decor: dg, topY: DECK_Y + h + 0.045 };
    }

    function buildRattanBasket(bx, bz, rTop, rBot, h) {
      addCyl(rTop, rBot, h, 10, M_RATTAN, bx, DECK_Y + h / 2, bz, root, true);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(rTop, 0.032, 6, 12), M_WOOD_MID);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(bx, DECK_Y + h, bz);
      root.add(rim);
      addCyl(rTop * 0.78, rTop * 0.78, 0.05, 8, M_WOOD_DARK, bx, DECK_Y + h - 0.07, bz, root, false);
    }

    // Kain motif Dayak Ketapang pada rak kain gantung
    const textileMats = [
      makeTextileMat('#4a1416', '#cdb892', '#7a2020', 'aso'),
      makeTextileMat('#8e1c1e', '#f1e3c8', '#17110d', 'ikat'),
      makeTextileMat('#141414', '#f2c21c', '#2f9a4a', 'manik'),
      makeTextileMat('#6b3a1c', '#e8d6a8', '#17110d', 'enggang'),
      makeTextileMat('#1c1410', '#c8242c', '#e3b341', 'rebung')
    ];

    const rakKainDecor = new THREE.Group();
    rakKainDecor.name = 'rak-kain-decor';
    root.add(rakKainDecor);
    function buildTextileRack(rx, rz, length, ry, matIndices) {
      const rg = new THREE.Group();
      rg.position.set(rx, DECK_Y, rz);
      rg.rotation.y = ry;
      rakKainDecor.add(rg);

      const rackH = 2.38;
      [-length / 2, length / 2].forEach((tx) => {
        addBox(0.11, rackH, 0.11, M_WOOD_DARK, tx, rackH / 2, 0, rg, true);
        addBox(0.13, 0.09, 0.64, M_WOOD_DARK, tx, 0.045, 0, rg, false);
      });
      addCyl(0.038, 0.038, length + 0.18, 8, M_GOLD, 0, rackH - 0.08, 0, rg, false).rotation.z = Math.PI / 2;
      addBox(length, 0.08, 0.08, M_WOOD_MID, 0, 0.28, 0, rg, false);

      const n = matIndices.length;
      const cw = (length - 0.28) / n - 0.07;
      matIndices.forEach((mi, idx) => {
        const cx = -length / 2 + 0.14 + (idx + 0.5) * ((length - 0.28) / n);
        const cloth = new THREE.Mesh(
          new THREE.BoxGeometry(cw, 1.72, 0.05),
          textileMats[mi % textileMats.length]
        );
        cloth.position.set(cx, rackH - 0.96, 0);
        cloth.castShadow = true;
        rg.add(cloth);
      });

      [-length * 0.28, length * 0.28].forEach((ox) => {
        interiorObstacles.push([rx + Math.cos(-ry) * ox, rz + Math.sin(-ry) * ox, 0.50]);
      });
    }

    // Penataan interior luas dengan lorong lebar > 2.8m agar lapang
    const boothKiriBelakang = buildBooth(-5.65, -1.25, 1.45, 2.4, 0, 'craft');
    const boothKiriDepan = buildBooth(-5.65, 2.05, 1.35, 1.45, 0, 'souvenir');

    const boothBelakangTengah = buildBooth(-0.85, -2.90, 2.9, 1.08, 0, 'souvenir');
    const boothBelakangKanan = buildBooth(2.60, -2.90, 2.6, 1.08, 0, 'souvenir');

    const boothKananDepan = buildBooth(2.15, 2.50, 2.8, 1.05, 0, 'souvenir');

    // 2 rak gantung kain tradisional tinggi & cerah di sayap kanan (+X)
    buildTextileRack(5.65, -1.55, 2.75, Math.PI / 2, [0, 1, 2]);
    buildTextileRack(5.65, 1.55, 2.75, Math.PI / 2, [3, 4, 0]);
    // manekin Alor Galeri (booth 5) di ujung rak: penghalang tambahan agar tidak tertembus
    interiorObstacles.push([4.93, 1.68, 0.32], [4.93, 2.28, 0.32]);
    // tangga tenun, bubu & keranjang tinggi Alor Galeri di depan rak
    interiorObstacles.push([5.2, -1.95, 0.4], [5.33, -1.12, 0.22], [5.04, 0.95, 0.27]);

    // Kelompok bakul anyaman rotan di sisi lorong
    buildRattanBasket(-0.55, 2.75, 0.30, 0.22, 0.66);
    buildRattanBasket(-0.04, 3.08, 0.25, 0.18, 0.52);
    buildRattanBasket(-0.96, 3.16, 0.22, 0.16, 0.42);
    interiorObstacles.push([-0.48, 2.95, 0.68]);

    buildRattanBasket(4.35, -0.05, 0.28, 0.21, 0.58);
    buildRattanBasket(4.70, 0.38, 0.22, 0.16, 0.44);
    interiorObstacles.push([4.50, 0.15, 0.55]);

    /* Slot lapak untuk katalog UMKM (koordinat lokal paviliun). Urutan = nomor booth, mengikuti
       alur jalan dari pintu: 1 kiri depan, 2 kiri belakang, 3 belakang tengah, 4 belakang kanan, 5 rak kain, 6 kanan depan.
       face = arah hadap lapak ke lorong pengunjung (rotasi Y), len = panjang muka lapak,
       dep = kedalaman meja, topY = tinggi permukaan meja (null = tanpa meja). */
    const boothSlots = [
      { id: 'kiri-depan', baseY: DECK_Y, x: -5.65, z: 2.05, face: Math.PI / 2, len: 1.45, dep: 1.35, topY: boothKiriDepan.topY, decor: boothKiriDepan.decor },
      { id: 'kiri-belakang', baseY: DECK_Y, x: -5.65, z: -1.25, face: Math.PI / 2, len: 2.4, dep: 1.45, topY: boothKiriBelakang.topY, decor: boothKiriBelakang.decor },
      { id: 'belakang-tengah', baseY: DECK_Y, x: -0.85, z: -2.90, face: 0, len: 2.9, dep: 1.08, topY: boothBelakangTengah.topY, decor: boothBelakangTengah.decor },
      { id: 'belakang-kanan', baseY: DECK_Y, x: 2.60, z: -2.90, face: 0, len: 2.6, dep: 1.08, topY: boothBelakangKanan.topY, decor: boothBelakangKanan.decor },
      { id: 'rak-kain', baseY: DECK_Y, x: 5.65, z: 0, face: -Math.PI / 2, len: 3.0, dep: 0.5, topY: null, signY: DECK_Y + 2.62, decor: rakKainDecor },
      { id: 'kanan-depan', baseY: DECK_Y, x: 2.15, z: 2.50, face: Math.PI, len: 2.8, dep: 1.05, topY: boothKananDepan.topY, decor: boothKananDepan.decor }
    ];

    /* ---------- Animasi pendar lentera lembut ---------- */
    function update(t) {
      for (let i = 0; i < lanternSprites.length; i++) {
        lanternSprites[i].material.opacity = 0.78 + 0.12 * Math.sin(t * 3.4 + i * 1.7);
      }
      warmLight1.intensity = 1.22 + 0.10 * Math.sin(t * 2.8);
      warmLight2.intensity = 1.22 + 0.10 * Math.cos(t * 2.5);
      warmLight3.intensity = 1.18 + 0.10 * Math.sin(t * 2.2 + 1.1);
    }

    /* ---------- Transformasi Ruang Lokal <-> Dunia (mendukung rotationY) ---------- */
    const cosR = Math.cos(rotationY);
    const sinR = Math.sin(rotationY);

    // Three.js rotationY: wx = cx + lx*cosR + lz*sinR, wz = cz - lx*sinR + lz*cosR
    function toWorld(lx, lz) {
      return [
        pos.x + lx * cosR + lz * sinR,
        pos.z - lx * sinR + lz * cosR
      ];
    }

    // Invers: lx = dx*cosR - dz*sinR, lz = dx*sinR + dz*cosR
    function toLocal(wx, wz) {
      const dx = wx - pos.x;
      const dz = wz - pos.z;
      return [
        dx * cosR - dz * sinR,
        dx * sinR + dz * cosR
      ];
    }

    const worldObstacles = interiorObstacles.map(([lx, lz, r]) => {
      const [wx, wz] = toWorld(lx, lz);
      return [wx, wz, DECK_Y, r];
    });

    /* ---------- Batas lokal untuk kolisi, tangga, & pembersihan rumput ---------- */
    const stairStartZ = HD + 0.14;
    const stairEndZ = stairStartZ + STAIR_D;
    const stairMinX = ENT_X - ENT_W / 2 + 0.18;
    const stairMaxX = ENT_X + ENT_W / 2 - 0.18;
    const deckMargin = 0.48;

    function stairHeightLocal(lz) {
      if (lz <= stairStartZ) return DECK_Y;
      if (lz >= stairEndZ) return 0;
      const frac = (lz - stairStartZ) / STAIR_D;
      const idx = Math.min(STEPS - 1, Math.max(0, Math.floor(frac * STEPS)));
      return DECK_Y - idx * stepH;
    }

    // Cek apakah titik dunia (wx, wz) berada di lantai beranda atau 5 anak tangga masuk
    function walkHeightAt(wx, wz) {
      const [lx, lz] = toLocal(wx, wz);
      // 1. Lantai beranda panggung (di dalam pagar)
      if (Math.abs(lx) <= HW - deckMargin && Math.abs(lz) <= HD - deckMargin) {
        return DECK_Y;
      }
      // 2. Tangga masuk 5 anak tangga (overlap ke beranda & halaman depan agar transisi mulus tanpa celah)
      if (lx >= stairMinX && lx <= stairMaxX && lz >= HD - deckMargin - 0.25 && lz <= stairEndZ + 0.35) {
        return stairHeightLocal(lz);
      }
      return null;
    }

    // Cek apakah titik dunia berada di tapak kolong bangunan atau sisi tangga (untuk blokir kolong & bersihkan rumput)
    function isInFootprint(wx, wz, margin = 0.35) {
      const [lx, lz] = toLocal(wx, wz);
      const inMain = Math.abs(lx) <= HW + margin && Math.abs(lz) <= HD + margin;
      const inStairs = lx >= ENT_X - ENT_W / 2 - margin - 0.18 &&
                       lx <= ENT_X + ENT_W / 2 + margin + 0.18 &&
                       lz >= HD - 0.2 &&
                       lz <= stairEndZ;
      return inMain || inStairs;
    }

    // Cek apakah pemain sedang berada di atas pendopo / tangga (untuk label HUD)
    function containsPlayer(wx, wz, wy) {
      if (wy <= 0.08) return false;
      const [lx, lz] = toLocal(wx, wz);
      return Math.abs(lx) <= HW + 0.3 && lz >= -HD - 0.3 && lz <= stairEndZ + 0.25;
    }

    const [entranceFootX, entranceFootZ] = toWorld(ENT_X, stairEndZ + 0.55);
    const [entranceDirX, entranceDirZ] = [sinR, cosR]; // arah keluar depan (+Z lokal)

    const bounds = {
      cx: pos.x,
      cz: pos.z,
      w: W,
      d: D,
      hw: HW,
      hd: HD,
      rotationY,
      deckY: DECK_Y,
      entranceFootX,
      entranceFootZ,
      entranceDirX,
      entranceDirZ
    };

    return {
      group: root,
      update,
      worldObstacles,
      bounds,
      toWorld,
      toLocal,
      walkHeightAt,
      isInFootprint,
      containsPlayer,
      boothSlots
    };
  }

  global.createUmkmPavilion = createUmkmPavilion;
})(window);
