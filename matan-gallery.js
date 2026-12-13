/* Diorama 3D Realistis Ruang Kerajaan Matan — Berbasis Referensi Arsitektur & Sejarah Ketapang */
window.buildMatanExhibit = function (T, kind) {
  const g = new T.Group();
  const B = T.BoxGeometry, C = T.CylinderGeometry, S = T.SphereGeometry, Cone = T.ConeGeometry;

  // Pembuat tekstur kanvas prosedural untuk serat kayu ulin, ukiran Melayu, air sungai, dan kain tenun
  function makeTex(w, h, draw, rx = 1, ry = 1) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 4;
    return t;
  }

  // Tekstur Papan Kayu Ulin & Pucuk Rebung Melayu
  const woodTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4e3422'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(28,15,6,0.22)' : 'rgba(145,98,58,0.16)';
      ctx.fillRect(0, i * 4, w, 2);
    }
  }, 2, 2);

  // Tekstur Dinding Kuning Kerajaan & Lis Hijau Zamrud (Khas Keraton Matan pada foto9.jpg & foto36.jpg)
  const palaceWallTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#eab82e'; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = 'rgba(160,110,10,0.18)'; ctx.fillRect(x, 0, 2, h);
    }
    // Sabuk bawah hijau zamrud & lis emas
    ctx.fillStyle = '#186a4b'; ctx.fillRect(0, h - 42, w, 42);
    ctx.fillStyle = '#14523a'; ctx.fillRect(0, 0, w, 16);
    ctx.fillStyle = '#f7d665'; ctx.fillRect(0, h - 46, w, 4);
    // Jendela berbingkai hijau-biru & ventilasi kerawang
    for (let i = 0; i < 3; i++) {
      const wx = 26 + i * 78, wy = 48;
      ctx.fillStyle = '#145a48'; ctx.fillRect(wx - 4, wy - 4, 48, 96);
      ctx.fillStyle = '#d99e1e'; ctx.fillRect(wx, wy, 40, 88);
      ctx.strokeStyle = '#145a48'; ctx.lineWidth = 3;
      ctx.strokeRect(wx + 3, wy + 3, 16, 82); ctx.strokeRect(wx + 21, wy + 3, 16, 82);
    }
  }, 2, 1);

  // Tekstur Teralis Silang Kuning-Hijau Serambi Keraton (Sesuai foto9.jpg & foto36.jpg)
  const latticeTex = makeTex(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#165e43'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f2c335'; ctx.lineWidth = 5;
    for (let x = -h; x < w + h; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x + h - 16, h - 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h - 8); ctx.lineTo(x + h - 16, 8); ctx.stroke();
    }
    ctx.fillStyle = '#f2c335'; ctx.fillRect(0, 0, w, 8); ctx.fillRect(0, h - 8, w, 8);
  }, 3, 1);

  // Tekstur Ukiran Kerawang Cokelat-Emas Gerbang Keraton (Sesuai foto36.jpg)
  const carvingTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#4a2b1d'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const cx = i * 32 + 16;
      ctx.beginPath(); ctx.arc(cx, h / 2, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 10, 12); ctx.lineTo(cx, h - 12); ctx.lineTo(cx + 10, 12); ctx.stroke();
    }
    ctx.fillStyle = '#e6b842'; ctx.fillRect(0, 0, w, 6); ctx.fillRect(0, h - 6, w, 6);
  }, 2, 1);

  // Tekstur Air Sungai Pawan Beriak
  const waterTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2d6870'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * w, y = Math.random() * h, l = 12 + Math.random() * 26;
      ctx.strokeStyle = i % 2 ? 'rgba(165,220,220,0.32)' : 'rgba(30,80,88,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * 0.5, y + 3, x + l, y); ctx.stroke();
    }
  }, 3, 2);

  // Tekstur Pita Pucuk Rebung Meja Koleksi
  const bandTex = makeTex(512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#1c3830'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c99b46'; ctx.fillRect(0, 0, w, 5); ctx.fillRect(0, h - 5, w, 5);
    for (let x = 16; x < w; x += 32) {
      ctx.fillStyle = '#d8aa4c';
      ctx.beginPath(); ctx.moveTo(x - 11, h - 8); ctx.lineTo(x, 10); ctx.lineTo(x + 11, h - 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a2822';
      ctx.beginPath(); ctx.arc(x, h - 16, 4, 0, Math.PI * 2); ctx.fill();
    }
  }, 2, 1);

  const matCache = {};
  function std(color, roughness = 0.68, metalness = 0.06, map = null) {
    const k = `${color}_${roughness}_${metalness}_${map ? map.uuid : ''}`;
    if (!matCache[k]) matCache[k] = new T.MeshStandardMaterial({color, roughness, metalness, map});
    return matCache[k];
  }

  const M = {
    wood: std(0x523624, 0.72, 0.05, woodTex),
    darkUlin: std(0x2c1d14, 0.78, 0.05, woodTex),
    gold: std(0xdba948, 0.32, 0.62),
    brass: std(0xc4933b, 0.38, 0.55),
    green: std(0x1d4d3e, 0.65, 0.05),
    emerald: std(0x166849, 0.58, 0.06),
    royalYellow: std(0xefc034, 0.55, 0.06),
    palaceWall: std(0xffffff, 0.62, 0.04, palaceWallTex),
    lattice: std(0xffffff, 0.6, 0.04, latticeTex),
    carving: std(0xffffff, 0.65, 0.08, carvingTex),
    cream: std(0xf2e6c9, 0.7, 0.03),
    red: std(0x8c2922, 0.55, 0.06),
    velvet: std(0xa62420, 0.48, 0.08),
    roofShingle: std(0x5e3c28, 0.82, 0.04, woodTex),
    greenRoof: std(0x236649, 0.65, 0.08),
    water: std(0x7fc4cc, 0.22, 0.25, waterTex),
    iron: std(0x23272a, 0.42, 0.65),
    stone: std(0x9a9688, 0.85, 0.04),
    terrain: std(0x4c7344, 0.88, 0.02),
    foliage1: std(0x2e6936, 0.82, 0.02),
    foliage2: std(0x3f8242, 0.8, 0.02)
  };

  function add(geo, mat, x = 0, y = 0, z = 0, par = g) {
    const m = new T.Mesh(geo, mat.isMaterial ? mat : std(mat));
    m.position.set(x, y, z);
    par.add(m);
    return m;
  }
  const box = (w, h, d, x, y, z, m, par = g) => add(new B(w, h, d), m, x, y, z, par);
  const cyl = (rt, rb, h, x, y, z, m, seg = 16, par = g) => add(new C(rt, rb, h, seg), m, x, y, z, par);
  const sph = (r, x, y, z, m, sx = 1, sy = 1, sz = 1, par = g) => {
    const o = add(new S(r, 16, 12), m, x, y, z, par);
    o.scale.set(sx, sy, sz);
    return o;
  };
  const piv = (x = 0, y = 0, z = 0, par = g) => {
    const o = new T.Group();
    o.position.set(x, y, z);
    par.add(o);
    return o;
  };
  const tube = (pts, r, m, par = g, seg = 24) => {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
    return add(new T.TubeGeometry(curve, seg, r, 8, false), m, 0, 0, 0, par);
  };

  function plaque(lines, w, h, x, y, z, par = g) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = Math.max(128, Math.round(1024 * h / w));
    const c = canvas.getContext('2d'), H = canvas.height;
    c.fillStyle = '#1c3b33'; c.fillRect(0, 0, 1024, H);
    c.strokeStyle = '#d4a64a'; c.lineWidth = 8; c.strokeRect(12, 12, 1000, H - 24);
    c.strokeStyle = 'rgba(212,166,74,0.35)'; c.lineWidth = 3; c.strokeRect(24, 24, 976, H - 48);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((line, i) => {
      let size = lines.length > 2 ? 34 : (i === 0 ? 44 : 32);
      c.font = (i === 0 ? 'bold ' : '') + size + 'px Georgia, serif';
      while (c.measureText(line).width > 930 && size > 16) {
        size--;
        c.font = (i === 0 ? 'bold ' : '') + size + 'px Georgia, serif';
      }
      c.fillStyle = i === 0 ? '#f7e4b2' : '#dfd3b8';
      c.fillText(line, 512, H * (i + 1) / (lines.length + 1));
    });
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: new T.CanvasTexture(canvas)}));
    p.position.set(x, y, z);
    par.add(p);
    return p;
  }

  // Komponen Pohon Hutan Tropis Miniatur
  function addMiniTree(par, x, y, z, sc = 1) {
    cyl(0.015 * sc, 0.022 * sc, 0.16 * sc, x, y + 0.08 * sc, z, M.wood, 8, par);
    sph(0.075 * sc, x, y + 0.18 * sc, z, M.foliage1, 1.1, 0.9, 1.1, par);
    sph(0.055 * sc, x + 0.03 * sc, y + 0.23 * sc, z - 0.02 * sc, M.foliage2, 1, 0.85, 1, par);
  }

  // Komponen Perahu Lanchang Kuning / Kapal Layar Nusantara
  function addRoyalBoat(par, x, y, z, sc = 1, isPinisi = false) {
    const bg = piv(x, y, z, par);
    bg.scale.setScalar(sc);
    // Lambung perahu berukir
    const hull = sph(0.28, 0, 0.04, 0, isPinisi ? M.darkUlin : M.wood, 1.45, 0.28, 0.42, bg);
    box(0.58, 0.025, 0.18, 0, 0.08, 0, M.gold, bg);
    // Haluan & Buritan melengkung
    for (const s of [-1, 1]) {
      const prow = add(new Cone(0.035, 0.18, 8), M.gold, s * 0.38, 0.12, 0, bg);
      prow.rotation.z = -s * 0.65;
    }
    if (isPinisi) {
      // Kabin dek & dua tiang layar Kapal Pinisi Bugis (Opu Lima)
      box(0.28, 0.09, 0.13, -0.04, 0.13, 0, M.wood, bg);
      box(0.30, 0.02, 0.15, -0.04, 0.18, 0, M.gold, bg);
      // Cucur haluan (bowsprit)
      const sprit = cyl(0.008, 0.014, 0.26, 0.42, 0.14, 0, M.wood, 8, bg);
      sprit.rotation.z = -1.15;
      [[-0.08, 0.52, 1], [0.16, 0.44, 0.82]].forEach(([mx, mh, ms]) => {
        cyl(0.012, 0.016, mh, mx, mh / 2 + 0.08, 0, M.wood, 8, bg);
        const sail = box(0.22 * ms, 0.28 * ms, 0.01, mx + 0.02, mh * 0.58 + 0.06, 0, M.cream, bg);
        sail.rotation.y = 0.18;
        box(0.24 * ms, 0.014, 0.014, mx + 0.02, mh * 0.82 + 0.06, 0, M.gold, bg);
        box(0.24 * ms, 0.014, 0.014, mx + 0.02, mh * 0.34 + 0.06, 0, M.gold, bg);
        // Bendera merah-emas di puncak tiang
        box(0.09, 0.035, 0.008, mx - 0.045, mh + 0.07, 0, M.red, bg);
      });
    } else {
      // Lanchang Kerajaan Melayu dengan kajang atap & layar tunggal
      box(0.22, 0.08, 0.12, -0.02, 0.12, 0, M.royalYellow, bg);
      const r = add(new Cone(0.14, 0.08, 4), M.greenRoof, -0.02, 0.19, 0, bg);
      r.rotation.y = Math.PI / 4; r.scale.set(1.3, 1, 0.85);
      cyl(0.01, 0.012, 0.38, 0.12, 0.26, 0, M.gold, 8, bg);
      const sail = box(0.18, 0.22, 0.008, 0.13, 0.28, 0, M.cream, bg);
      sail.rotation.y = 0.2;
    }
    return bg;
  }

  // Komponen Singgasana Kerajaan Berlapis Beludru Merah & Ukiran Emas
  function addRoyalThrone(par, x, y, z, sc = 1, withUmbrella = false) {
    const tg = piv(x, y, z, par);
    tg.scale.setScalar(sc);
    // Alas berundak berlapis karpet merah-emas
    box(0.52, 0.04, 0.46, 0, 0.02, 0, M.gold, tg);
    box(0.44, 0.04, 0.38, 0, 0.06, -0.02, M.velvet, tg);
    // Dudukan & sandaran lengan berukir
    box(0.32, 0.12, 0.26, 0, 0.14, -0.02, M.gold, tg);
    box(0.28, 0.04, 0.24, 0, 0.21, -0.01, M.velvet, tg);
    for (const s of [-1, 1]) {
      box(0.045, 0.14, 0.26, s * 0.15, 0.24, -0.02, M.gold, tg);
      cyl(0.02, 0.025, 0.42, s * 0.16, 0.29, -0.13, M.gold, 10, tg);
      sph(0.032, s * 0.16, 0.52, -0.13, M.gold, 1, 1.3, 1, tg);
    }
    // Sandaran punggung tinggi bermahkota ukiran Melayu
    box(0.30, 0.36, 0.045, 0, 0.36, -0.13, M.gold, tg);
    box(0.24, 0.30, 0.052, 0, 0.36, -0.125, M.velvet, tg);
    sph(0.08, 0, 0.56, -0.13, M.gold, 1.5, 0.9, 0.35, tg);
    add(new Cone(0.045, 0.11, 6), M.gold, 0, 0.64, -0.13, tg);
    if (withUmbrella) {
      // Payung Kebesaran Kerajaan Kuning-Emas Bertingkat Tiga
      cyl(0.012, 0.015, 0.85, -0.22, 0.45, -0.12, M.gold, 10, tg);
      [[0.26, 0.09, 0.76], [0.20, 0.08, 0.84], [0.14, 0.07, 0.91]].forEach(([ur, uh, uy]) => {
        add(new Cone(ur, uh, 16), M.royalYellow, -0.22, uy, -0.12, tg);
        add(new C(ur, ur, 0.018, 16), M.gold, -0.22, uy - uh / 2, -0.12, tg);
      });
    }
    return tg;
  }

  // 1. Meja Podium & Etalase Museum Kerajaan Matan
  box(2.68, 0.15, 1.68, 0, 0.13, 0, M.wood);
  box(2.74, 0.045, 1.74, 0, 0.23, 0, M.gold);
  box(2.56, 0.63, 1.50, 0, 0.57, 0, M.green);
  // Sabuk ornamen Pucuk Rebung mengelilingi badan meja
  box(2.58, 0.14, 1.52, 0, 0.82, 0, std(0xffffff, 0.6, 0.1, bandTex));
  box(2.76, 0.08, 1.78, 0, 0.93, 0, M.gold);
  box(2.66, 0.07, 1.68, 0, 1.00, 0, M.cream);
  // Panel belakang berukir & deretan mahkota Pucuk Rebung emas
  box(2.72, 1.08, 0.085, 0, 1.66, -0.79, M.wood);
  box(2.64, 0.98, 0.02, 0, 1.66, -0.742, M.green);
  [-1.32, 1.32].forEach(px => {
    cyl(0.045, 0.05, 1.16, px, 1.64, -0.78, M.gold, 12);
    sph(0.06, px, 2.25, -0.78, M.gold, 1, 1.3, 1);
  });
  for (let i = 0; i < 11; i++) {
    const motif = add(new Cone(0.085, 0.19, 4), M.gold, -1.15 + i * 0.23, 2.24, -0.75);
    motif.rotation.y = Math.PI / 4;
  }

  const names = {
    matanOrigins: ['01 / JEJAK KERAJAAN TANJUNGPURA – MATAN', 'Negeri Baru • Sukadana • Sungai Matan'],
    matanJourney: ['02 / JEJAK PERPINDAHAN PUSAT KERAJAAN', 'Negeri Baru hingga Muliakerta • Alur Sungai Pawan'],
    matanZainuddin: ['03 / SULTAN MUHAMMAD ZAINUDDIN & OPU LIMA', 'Gusti Jakar Kencana (1665–1724) • Ikatan Nusantara'],
    matanKeraton: ['04 / KERATON MATAN DI MULIAKERTA', 'Panembahan Gusti Muhammad Saunan • Warisan Sejarah']
  };
  plaque(names[kind], 2.52, 0.46, 0, 1.92, -0.728);
  plaque(['GALERI SEJARAH KERAJAAN MATAN', 'Diorama Arsitektur & Sejarah Ketapang'], 2.25, 0.36, 0, 0.54, 0.758);

  const animatedBoats = [], animatedMarkers = [];

  // ============================================================================
  // KOLEKSI 1: matanOrigins (Istana Kuning-Hijau, Menara Anjungan & Meriam Pusaka sesuai foto9.jpg)
  // ============================================================================
  if (kind === 'matanOrigins') {
    // ---- Bahan khusus Keraton (dinding kuning, lis hijau, kusen biru, atap genteng cokelat) sesuai foto9.jpg ----
    const tileTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#5a2f22'; ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
        const v = 70 + Math.random() * 30 | 0;
        ctx.fillStyle = `rgb(${v + 30},${v - 20},${v - 35})`;
        ctx.fillRect(c * 16 + (r % 2) * 8, r * 16, 15, 13);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(c * 16 + (r % 2) * 8, r * 16 + 12, 16, 4);
      }
    }, 3, 3);
    const towerTileTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#3a3330'; ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
        const v = 52 + Math.random() * 22 | 0;
        ctx.fillStyle = `rgb(${v + 8},${v},${v - 4})`; ctx.fillRect(c * 16 + (r % 2) * 8, r * 16, 15, 13);
      }
    }, 2, 2);
    const grassTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#5d8a3a'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const g2 = 100 + Math.random() * 70 | 0;
        ctx.fillStyle = `rgba(${g2 - 50},${g2},${40 + Math.random() * 30 | 0},.55)`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 3 + Math.random() * 4);
      }
    }, 4, 3);
    const P = {
      wall: std(0xf1c62e, 0.62, 0.03),
      wallShade: std(0xd9ad22, 0.66, 0.03),
      skirt: std(0x2f8c78, 0.6, 0.04),
      trim: std(0x1f7a52, 0.55, 0.05),
      blue: std(0x2f5fa8, 0.5, 0.05),
      white: std(0xf4efe2, 0.6, 0.02),
      shutter: std(0xe8b923, 0.6, 0.03),
      glass: std(0x2b3a3e, 0.25, 0.3),
      roof: std(0xffffff, 0.8, 0.03, tileTex),
      roofDark: std(0xffffff, 0.82, 0.03, towerTileTex),
      grass: std(0xffffff, 0.92, 0.01, grassTex),
      path: std(0xb9b2a0, 0.85, 0.02),
      floor: std(0x8c5a3c, 0.7, 0.04, woodTex)
    };
    P.roof.side = P.roofDark.side = T.DoubleSide;

    // Atap limas (hip): alas w×d, tinggi h, bubungan sepanjang sumbu x
    function hipRoof(w, d, h, ridge, mat, x, y, z, par, rotY = 0) {
      const a = w / 2, b = d / 2, r = Math.max(0, ridge) / 2;
      const A = [-a, 0, b], Bv = [a, 0, b], Cv = [a, 0, -b], D = [-a, 0, -b], E = [-r, h, 0], F = [r, h, 0];
      const tris = [[A, Bv, F], [A, F, E], [Cv, D, E], [Cv, E, F], [Bv, Cv, F], [D, A, E]];
      const pos = [], uv = [];
      tris.forEach(t => t.forEach(p => { pos.push(...p); uv.push(p[0] * 2 + p[2] * 0.6, p[1] * 2.4 + p[2] * 1.6) }));
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      const m = add(geo, mat, x, y, z, par); m.rotation.y = rotY; return m;
    }
    // Atap pelana (gable) dengan gevel segitiga kuning, lis hijau, bubungan
    function gableRoof(span, len, h, x, y, z, par, rotY = 0, mat = P.roof, crown = false) {
      const rg = piv(x, y, z, par); rg.rotation.y = rotY;
      const half = span / 2, sl = Math.hypot(half, h), ang = Math.atan2(h, half);
      for (const s of [-1, 1]) {
        const pl = box(sl + 0.05, 0.022, len, s * half / 2, h / 2, 0, mat, rg); pl.rotation.z = -s * ang;
      }
      box(0.03, 0.03, len + 0.01, 0, h + 0.008, 0, P.trim, rg);
      for (const e of [-1, 1]) {
        const tri = new T.Shape(); tri.moveTo(-half + 0.03, 0); tri.lineTo(half - 0.03, 0); tri.lineTo(0, h - 0.025); tri.closePath();
        const gv = add(new T.ExtrudeGeometry(tri, { depth: 0.012, bevelEnabled: false }), P.wall, 0, 0, e * (len / 2 - 0.03) - 0.006, rg);
        // ventilasi kisi kecil di tengah gevel
        box(0.07, 0.045, 0.006, 0, h * 0.38, e * (len / 2 - 0.02), P.trim, rg);
        for (const s of [-1, 1]) {
          const lp = box(sl + 0.08, 0.022, 0.016, s * (half / 2), h / 2 + 0.008, e * (len / 2 - 0.005), P.white, rg); lp.rotation.z = -s * ang;
        }
        if (crown) {
          // Mahkota ukiran kuning emas di puncak gevel (khas foto9.jpg)
          const cz = e * (len / 2 + 0.01);
          add(new Cone(0.016, 0.09, 6), M.gold, 0, h + 0.06, cz, rg);
          for (const s of [-1, 1]) {
            const curl = add(new T.TorusGeometry(0.03, 0.007, 6, 14, Math.PI * 1.3), M.gold, s * 0.04, h + 0.035, cz, rg);
            curl.rotation.z = s > 0 ? -0.2 : Math.PI + 0.2;
            const leaf = add(new Cone(0.01, 0.05, 5), M.gold, s * 0.075, h + 0.01, cz, rg); leaf.rotation.z = -s * 0.9;
          }
        }
      }
      return rg;
    }
    // Jendela tinggi berdaun kuning, kusen biru (menghadap +z dari bidang dinding)
    function windowAt(par, x, y, z, w = 0.075, h = 0.15, rotY = 0) {
      const wp = piv(x, y, z, par); wp.rotation.y = rotY;
      box(w + 0.022, h + 0.022, 0.008, 0, 0, 0, P.blue, wp);
      box(w, h, 0.01, 0, 0, 0.002, P.shutter, wp);
      box(0.006, h, 0.012, 0, 0, 0.004, P.blue, wp);
      for (const s of [-1, 1]) box(w * 0.36, h * 0.38, 0.012, s * w * 0.24, h * 0.18, 0.004, P.glass, wp);
      box(w + 0.04, 0.014, 0.02, 0, h / 2 + 0.018, 0.006, P.trim, wp);
      return wp;
    }

    // ---- Halaman rumput, jalan setapak, tepian sungai kecil di belakang ----
    box(2.48, 0.04, 1.42, 0, 1.05, 0, P.grass);
    box(2.48, 0.02, 0.16, 0, 1.075, -0.62, M.water);
    box(0.26, 0.046, 0.4, -0.36, 1.052, 0.5, P.path);

    // ---- Bangunan utama (sayap kiri, 1 lantai panggung rendah) ----
    const pal = piv(-0.38, 1.07, -0.24);
    const WW = 1.2, WD = 0.5, WH = 0.3;
    box(WW + 0.04, 0.07, WD + 0.04, 0, 0.035, 0, P.skirt, pal);
    box(WW, WH, WD, 0, 0.07 + WH / 2, 0, P.wall, pal);
    box(WW + 0.02, 0.02, WD + 0.02, 0, 0.07 + WH, 0, P.trim, pal);
    // jendela depan & samping
    [-0.48, -0.3, 0.3, 0.48].forEach(wx => windowAt(pal, wx, 0.07 + WH * 0.5, WD / 2 + 0.005));
    [-0.12, 0.12].forEach(wz => windowAt(pal, -WW / 2 - 0.005, 0.07 + WH * 0.5, wz, 0.07, 0.14, -Math.PI / 2));
    // atap limas genteng cokelat
    hipRoof(WW + 0.18, WD + 0.2, 0.26, WW - WD, P.roof, 0, 0.07 + WH + 0.01, 0, pal);
    box(WW + 0.2, 0.018, WD + 0.22, 0, 0.07 + WH + 0.005, 0, P.white, pal);

    // ---- Serambi depan berpagar teralis silang hijau-kuning & tiang ----
    const ser = piv(0, 0, WD / 2 + 0.13, pal);
    box(WW - 0.1, 0.07, 0.26, 0, 0.035, 0, P.skirt, ser);
    box(WW - 0.12, 0.012, 0.24, 0, 0.076, 0, P.floor, ser);
    box(WW - 0.14, 0.075, 0.012, 0, 0.12, 0.115, M.lattice, ser);
    [-1, 1].forEach(s => box(0.012, 0.075, 0.22, s * (WW / 2 - 0.07), 0.12, 0, M.lattice, ser));
    box(WW - 0.12, 0.012, 0.02, 0, 0.162, 0.115, P.trim, ser);
    for (let i = 0; i <= 6; i++) {
      const px = -(WW / 2 - 0.07) + i * ((WW - 0.14) / 6);
      box(0.022, 0.24, 0.022, px, 0.2, 0.115, P.white, ser);
      box(0.03, 0.02, 0.03, px, 0.09, 0.115, P.trim, ser);
    }
    // atap serambi miring
    const sr = box(WW + 0.02, 0.018, 0.32, 0, 0.345, 0.02, P.roof, ser); sr.rotation.x = 0.32;
    box(WW + 0.02, 0.03, 0.012, 0, 0.3, 0.17, P.white, ser);
    // tangga depan putih menuju jalan setapak
    for (let i = 0; i < 3; i++) box(0.22, 0.024, 0.05, 0.02, 0.012 + i * 0.022, 0.17 - i * 0.04, P.white, ser);

    // ---- Gevel depan bermahkota di tengah atap (ikon foto9.jpg) ----
    // bubungan memanjang ke depan sehingga segitiga gevel menghadap pengunjung (+z)
    gableRoof(0.46, 0.34, 0.3, 0.04, 0.07 + WH + 0.01, 0.2, pal, 0, P.roof, true);

    // ---- Bagian tengah 2 lantai dengan loteng berpagar ----
    const mid = piv(0.38, 1.07, -0.28);
    box(0.36, 0.07, 0.44, 0, 0.035, 0, P.skirt, mid);
    box(0.34, 0.5, 0.42, 0, 0.32, 0, P.wall, mid);
    box(0.36, 0.02, 0.44, 0, 0.36, 0, P.trim, mid);
    windowAt(mid, -0.07, 0.22, 0.215); windowAt(mid, 0.07, 0.22, 0.215);
    windowAt(mid, 0, 0.47, 0.215, 0.07, 0.12);
    gableRoof(0.42, 0.5, 0.22, 0, 0.57, 0, mid, Math.PI / 2, P.roof, false);

    // ---- Menara anjungan 2 lantai (kanan) dengan lantai atas terbuka ----
    const tw = piv(0.8, 1.07, -0.18);
    const TW = 0.42;
    box(TW + 0.04, 0.07, TW + 0.04, 0, 0.035, 0, P.skirt, tw);
    box(TW, 0.46, TW, 0, 0.3, 0, P.wall, tw);
    for (let i = 0; i < 4; i++) {
      const f = piv(0, 0, 0, tw); f.rotation.y = i * Math.PI / 2;
      windowAt(f, -0.09, 0.27, TW / 2 + 0.005, 0.07, 0.17);
      windowAt(f, 0.09, 0.27, TW / 2 + 0.005, 0.07, 0.17);
    }
    // lantai balkon menjorok & pagar balkon (baluster kuning, list hijau)
    box(TW + 0.1, 0.03, TW + 0.1, 0, 0.545, 0, P.trim, tw);
    box(TW + 0.06, 0.012, TW + 0.06, 0, 0.565, 0, P.floor, tw);
    for (let i = 0; i < 4; i++) {
      const f = piv(0, 0, 0, tw); f.rotation.y = i * Math.PI / 2;
      box(TW + 0.08, 0.016, 0.016, 0, 0.655, (TW + 0.06) / 2, P.trim, f);
      for (let k = 0; k < 9; k++) box(0.01, 0.08, 0.01, -TW / 2 - 0.02 + k * ((TW + 0.04) / 8), 0.61, (TW + 0.06) / 2, P.wall, f);
    }
    // tiang-tiang lantai atas terbuka & dinding dalam gelap
    box(TW - 0.12, 0.24, TW - 0.12, 0, 0.69, 0, P.wallShade, tw);
    [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([sx, sz]) => {
      box(0.024, 0.26, 0.024, sx * (TW / 2 + 0.01), 0.7, sz * (TW / 2 + 0.01), P.wall, tw);
    });
    // lis atas & atap limas runcing gelap dengan tiang bendera
    box(TW + 0.08, 0.03, TW + 0.08, 0, 0.84, 0, P.trim, tw);
    box(TW + 0.02, 0.04, TW + 0.02, 0, 0.81, 0, P.wall, tw);
    hipRoof(TW + 0.24, TW + 0.24, 0.22, 0, P.roofDark, 0, 0.855, 0, tw);
    box(TW + 0.26, 0.016, TW + 0.26, 0, 0.86, 0, P.white, tw);
    cyl(0.006, 0.006, 0.16, 0, 1.15, 0, M.iron, 6, tw);
    box(0.08, 0.05, 0.004, 0.04, 1.2, 0, std(0xf0c42c, 0.6, 0.02), tw);

    // ---- Meriam pusaka di atas dudukan berundak kuning, alas hijau (latar depan foto9.jpg) ----
    const cn = piv(-0.78, 1.07, 0.42);
    cn.rotation.y = 0.55;
    box(0.36, 0.06, 0.22, 0, 0.03, 0, P.skirt, cn);
    box(0.32, 0.05, 0.18, 0.0, 0.085, 0, P.wall, cn);
    box(0.25, 0.045, 0.15, -0.02, 0.132, 0, P.wall, cn);
    box(0.12, 0.04, 0.12, -0.08, 0.175, 0, P.wall, cn);
    box(0.32, 0.006, 0.18, 0.0, 0.111, 0, P.wallShade, cn);
    const barrelPiv = piv(0.0, 0.205, 0, cn); barrelPiv.rotation.z = Math.PI / 2 + 0.12;
    const barrelGeo = new T.LatheGeometry([
      [0.0, -0.26], [0.03, -0.26], [0.046, -0.245], [0.05, -0.22], [0.048, -0.17], [0.054, -0.16], [0.054, -0.14], [0.046, -0.13],
      [0.042, 0.02], [0.047, 0.03], [0.047, 0.05], [0.04, 0.06], [0.036, 0.2], [0.042, 0.21], [0.044, 0.24], [0.036, 0.25], [0.022, 0.25], [0.022, 0.2]
    ].map(p => new T.Vector2(p[0], p[1])), 24);
    add(barrelGeo, M.iron, 0, 0, 0, barrelPiv);
    sph(0.028, 0, -0.285, 0, M.iron, 1, 1, 1, barrelPiv);
    cyl(0.012, 0.012, 0.13, 0, -0.07, 0, M.iron, 8, barrelPiv).rotation.x = Math.PI / 2;

    // ---- Dermaga kecil & perahu lancang kerajaan di sungai belakang + pepohonan ----
    animatedBoats.push(addRoyalBoat(g, -0.6, 1.07, -0.62, 0.5, false));
    [[-1.1, 0.38, 0.95], [-1.1, -0.3, 1.15], [1.1, 0.34, 0.9], [1.16, -0.05, 1.0], [-1.14, 0.08, 0.75]].forEach(([tx, tz, ts]) => {
      addMiniTree(g, tx, 1.07, tz, ts);
    });
    // semak bunga di depan serambi & menara
    [[-0.2, 0.28], [0.05, 0.28], [0.3, 0.28], [0.6, 0.28], [0.88, 0.28]].forEach(([bx, bz], i) => {
      sph(0.04, bx, 1.095, bz + 0.06, M.foliage2, 1.4, 0.8, 1);
      sph(0.012, bx + 0.02, 1.12, bz + 0.07, std(i % 2 ? 0xd94f6a : 0xf2d24b, 0.6, 0.02));
    });
  }

  // ============================================================================
  // KOLEKSI 2: matanJourney (Peta Relief Alur Sungai Pawan & 7 Situs Pusat Kerajaan + Pendopo Tanjungpura foto11.jpg)
  // ============================================================================
  if (kind === 'matanJourney') {
    // Alas Peta Relief Lembah Sungai Pawan
    box(2.48, 0.045, 1.42, 0, 1.05, 0, M.terrain);
    // Bukit-bukit hijau halus di hulu dan pesisir
    [[-0.95, -0.32, 0.32, 0.12], [-0.35, -0.36, 0.28, 0.10], [0.25, -0.34, 0.30, 0.11], [0.88, -0.28, 0.26, 0.09]].forEach(([hx, hz, hr, hh]) => {
      sph(hr, hx, 1.06, hz, M.foliage1, 1.3, hh / hr, 0.85);
    });

    // Aliran Berkelok Sungai Pawan & Anak Sungai Matan
    const riverPts = [
      [-1.08, 1.082, -0.10], [-0.72, 1.082, 0.24], [-0.36, 1.082, -0.06],
      [0.0, 1.082, 0.26], [0.36, 1.082, -0.04], [0.72, 1.082, 0.24], [1.08, 1.082, 0.02]
    ];
    const mainRiver = tube(riverPts, 0.068, M.water, g, 48);
    mainRiver.scale.y = 0.22;
    mainRiver.position.y = 1.082 * (1 - 0.22);

    // 7 Titik Pusat Pemerintahan dengan Miniatur Ikonik Masing-Masing Situs
    const nodes = [
      [-1.02, -0.08, '1. Negeri Baru'],
      [-0.68, 0.24, '2. Sukadana'],
      [-0.34, -0.06, '3. S. Matan'],
      [0.0, 0.26, '4. Indralaya'],
      [0.34, -0.04, '5. Kartapura'],
      [0.68, 0.24, '6. Tanjungpura'],
      [1.02, 0.02, '7. Muliakerta']
    ];

    nodes.forEach(([nx, nz, label], idx) => {
      const ng = piv(nx, 1.07, nz - 0.16);
      // Alas batu bundar situs
      cyl(0.11, 0.12, 0.03, 0, 0.015, 0, M.gold, 16, ng);
      if (idx === 0) {
        // 1. Negeri Baru: Struktur Bata Candi & Prasasti Awal Tanjungpura
        box(0.14, 0.06, 0.14, 0, 0.06, 0, std(0xa6583c, 0.8), ng);
        box(0.10, 0.06, 0.10, 0, 0.12, 0, std(0xb86848, 0.8), ng);
        add(new Cone(0.05, 0.09, 4), M.gold, 0, 0.19, 0, ng);
      } else if (idx === 5) {
        // 6. Desa Tanjungpura: Pendopo Hijau-Kuning Situs Makam Keramat & Jalan Keramik Hitam-Putih (Persis foto11.jpg!)
        box(0.06, 0.015, 0.18, 0, 0.02, 0.12, M.cream, ng);
        box(0.22, 0.09, 0.16, 0, 0.07, 0, M.royalYellow, ng);
        const gRoof = add(new Cone(0.20, 0.11, 4), M.greenRoof, 0, 0.16, 0, ng);
        gRoof.rotation.y = Math.PI / 4; gRoof.scale.set(1.25, 1, 0.9);
        const porch = add(new Cone(0.08, 0.06, 4), M.greenRoof, 0, 0.12, 0.09, ng);
        porch.rotation.y = Math.PI / 4;
      } else if (idx === 6) {
        // 7. Muliakerta: Miniatur Keraton Kuning-Hijau Bermahkota
        box(0.20, 0.11, 0.15, 0, 0.08, 0, M.palaceWall, ng);
        const kRoof = add(new Cone(0.16, 0.10, 4), M.roofShingle, 0, 0.18, 0, ng);
        kRoof.rotation.y = Math.PI / 4;
        add(new Cone(0.02, 0.07, 6), M.gold, 0, 0.25, 0, ng);
      } else {
        // 2, 3, 4, 5: Balai Kerajaan Panggung Melayu Beratap Limas
        box(0.16, 0.09, 0.13, 0, 0.07, 0, M.cream, ng);
        const r = add(new Cone(0.13, 0.09, 4), idx % 2 ? M.red : M.greenRoof, 0, 0.15, 0, ng);
        r.rotation.y = Math.PI / 4;
      }
      // Tiang penanda nomor emas di atas tiap situs
      const badge = plaque([String(idx + 1)], 0.12, 0.12, 0, 0.34, 0.02, ng);
      animatedMarkers.push(badge);
    });

    // Dua Perahu Menyusuri Jalur Perdagangan & Perpindahan Sungai Pawan
    animatedBoats.push(addRoyalBoat(g, -0.52, 1.07, 0.12, 0.52, false));
    animatedBoats.push(addRoyalBoat(g, 0.52, 1.07, 0.14, 0.52, false));

    plaque([
      '1 Negeri Baru • 2 Sukadana • 3 Sungai Matan • 4 Indralaya',
      '5 Kartapura • 6 Desa Tanjungpura • 7 Muliakerta (Benua Kayong)'
    ], 2.46, 0.36, 0, 1.36, -0.71);
  }

  // ============================================================================
  // KOLEKSI 3: matanZainuddin (Sultan Muhammad Zainuddin / foto10.jpg, Singgasana, & Kapal Pinisi Opu Lima Bugis)
  // ============================================================================
  if (kind === 'matanZainuddin') {
    // Lantai Balairung Istana di Kiri-Tengah & Perairan Pelabuhan Matan di Kanan
    box(1.62, 0.04, 1.38, -0.42, 1.05, 0, M.wood);
    box(1.54, 0.015, 1.28, -0.42, 1.075, 0, M.velvet);
    box(0.88, 0.035, 1.38, 0.80, 1.05, 0, M.water);
    // Dermaga Kayu Penghubung Istana dan Pelabuhan
    box(0.32, 0.04, 0.38, 0.38, 1.08, 0.15, M.wood);

    // 1. Balairung & Singgasana Sultan Muhammad Zainuddin (Sisi Kiri)
    addRoyalThrone(g, -0.82, 1.08, -0.08, 1.05, true);

    // Figur Kehormatan Sultan Muhammad Zainuddin (Terinspirasi foto10.jpg: Sorban Putih-Emas, Jubah Putih, Selempang Tenun Merah-Hitam-Emas & Tongkat)
    const sultan = piv(-0.46, 1.08, 0.06);
    cyl(0.11, 0.13, 0.04, 0, 0.02, 0, M.gold, 16, sultan);
    // Jubah putih panjang & selempang tenun merah-hitam-emas menyilang di dada
    cyl(0.085, 0.105, 0.38, 0, 0.22, 0, M.cream, 16, sultan);
    const sash = box(0.065, 0.36, 0.18, 0.01, 0.24, 0, M.velvet, sultan);
    sash.rotation.z = -0.42;
    const sashStripe = box(0.022, 0.37, 0.185, 0.01, 0.24, 0, M.darkUlin, sultan);
    sashStripe.rotation.z = -0.42;
    const sashGold = box(0.072, 0.36, 0.175, 0.01, 0.24, 0, M.gold, sultan);
    sashGold.rotation.z = -0.42;
    // Bahu, Kepala & Sorban Putih-Merah-Emas khas foto10.jpg
    sph(0.065, 0, 0.47, 0, std(0xc99268, 0.7), 0.92, 1.08, 0.92, sultan);
    const turban = add(new T.TorusGeometry(0.062, 0.024, 10, 20), M.cream, 0, 0.51, 0, sultan);
    turban.rotation.x = Math.PI / 2 - 0.12;
    cyl(0.058, 0.062, 0.055, 0, 0.54, 0, M.velvet, 16, sultan);
    cyl(0.060, 0.060, 0.018, 0, 0.53, 0, M.gold, 16, sultan);
    // Tangan kanan memegang Tongkat Kesultanan berhulu lengkung hitam-emas (foto10.jpg)
    cyl(0.022, 0.026, 0.22, -0.095, 0.30, 0.04, M.cream, 10, sultan).rotation.z = 0.22;
    cyl(0.009, 0.007, 0.34, -0.12, 0.18, 0.08, M.darkUlin, 8, sultan);
    const caneTop = add(new T.TorusGeometry(0.022, 0.009, 8, 12, Math.PI), M.darkUlin, -0.12, 0.35, 0.06, sultan);
    caneTop.rotation.y = Math.PI / 2;

    // 2. Monumen Persaudaraan Opu Lima Bugis (Opu Daeng Menambon & 4 Saudaranya + Ikatan Putri Kesuma)
    const opuGrp = piv(0.02, 1.08, 0.04);
    box(0.68, 0.05, 0.34, 0, 0.025, 0, M.gold, opuGrp);
    box(0.62, 0.04, 0.28, 0, 0.06, 0, M.darkUlin, opuGrp);
    for (let i = 0; i < 5; i++) {
      const ox = (i - 2) * 0.125, isCenter = i === 2;
      const fig = piv(ox, 0.08, 0, opuGrp);
      // Busana Bangsawan Bugis (Jas Tutup Merah/Hitam, Sarung Sabbe Emas, & Songkok Recca)
      cyl(0.032, 0.038, isCenter ? 0.24 : 0.21, 0, isCenter ? 0.12 : 0.105, 0, isCenter ? M.velvet : M.darkUlin, 12, fig);
      cyl(0.036, 0.039, 0.09, 0, 0.06, 0, M.gold, 12, fig);
      sph(0.032, 0, isCenter ? 0.27 : 0.24, 0, std(0xc99268, 0.7), 1, 1.08, 1, fig);
      cyl(0.033, 0.034, 0.035, 0, isCenter ? 0.305 : 0.275, 0, M.darkUlin, 12, fig);
      cyl(0.035, 0.035, 0.012, 0, isCenter ? 0.295 : 0.265, 0, M.gold, 12, fig);
      // Keris Pusaka Bugis terselip di pinggang
      box(0.012, 0.09, 0.018, 0.02, 0.11, 0.035, M.gold, fig).rotation.z = -0.45;
    }

    // 3. Kapal Layar Pinisi Opu Lima Bugis Berlabuh di Perairan Kanan
    const pinisi = addRoyalBoat(g, 0.82, 1.07, 0.08, 1.05, true);
    pinisi.rotation.y = -0.35;
    animatedBoats.push(pinisi);

    plaque([
      'OPU LIMA BUGIS & KESULTANAN MATAN',
      'Opu Daeng Menambon + Putri Kesuma • Ikatan Keluarga & Politik Nusantara'
    ], 1.65, 0.38, 0.22, 1.38, -0.71);
  }

  // ============================================================================
  // KOLEKSI 4: matanKeraton (Anjungan Tangga Kembar Keraton Matan Muliakerta 1924 & Singgasana Kembar sesuai foto36.jpg)
  // ============================================================================
  if (kind === 'matanKeraton') {
    // Halaman Keraton Muliakerta
    box(2.48, 0.04, 1.42, 0, 1.05, 0, M.terrain);
    box(0.56, 0.045, 0.42, 0.18, 1.052, 0.46, M.stone);

    // 1. Sayap Bangunan Utama Keraton Kuning-Hijau di Sisi Kiri (Sesuai foto36.jpg)
    const leftWing = piv(-0.62, 1.07, -0.14);
    box(1.12, 0.12, 0.62, 0, 0.06, 0, M.emerald, leftWing);
    box(1.08, 0.48, 0.58, 0, 0.36, 0, M.palaceWall, leftWing);
    // Serambi berpagar teralis silang kuning-hijau
    box(1.12, 0.04, 0.22, 0, 0.12, 0.38, M.emerald, leftWing);
    box(1.10, 0.10, 0.022, 0, 0.18, 0.48, M.lattice, leftWing);
    for (let i = -2; i <= 2; i++) {
      cyl(0.015, 0.015, 0.36, i * 0.24, 0.30, 0.48, M.royalYellow, 8, leftWing);
    }
    // Atap Sayap Kiri & Anjungan Balkon Lantai 2 (foto36.jpg)
    const lwRoof = add(new Cone(0.84, 0.34, 4), M.roofShingle, 0, 0.76, 0, leftWing);
    lwRoof.rotation.y = Math.PI / 4; lwRoof.scale.set(1.05, 1, 0.62);
    // Dormer/Balkon atas di tengah sayap kiri
    box(0.42, 0.22, 0.36, 0.08, 0.68, 0.18, M.royalYellow, leftWing);
    box(0.46, 0.08, 0.18, 0.08, 0.58, 0.42, M.lattice, leftWing);
    const dmRoof = add(new Cone(0.34, 0.20, 4), M.roofShingle, 0.08, 0.88, 0.18, leftWing);
    dmRoof.rotation.y = Math.PI / 4;
    add(new Cone(0.018, 0.12, 6), M.gold, 0.08, 1.02, 0.18, leftWing);

    // 2. Anjungan Gerbang Utama Bertangga Kembar & Ukiran Kerawang Kayu Ulin (Fokus Utama foto36.jpg!)
    const pavilion = piv(0.18, 1.07, -0.02);
    // Podium panggung bawah berpanel hijau-kuning
    box(0.78, 0.22, 0.68, 0, 0.11, 0, M.emerald, pavilion);
    box(0.80, 0.035, 0.70, 0, 0.22, 0, M.royalYellow, pavilion);
    // Empat Tiang Utama Kayu Ulin Hitam-Cokelat Kokoh (Sesuai foto36.jpg)
    [[-0.34, -0.28], [0.34, -0.28], [-0.34, 0.28], [0.34, 0.28]].forEach(([px, pz]) => {
      box(0.065, 0.62, 0.065, px, 0.52, pz, M.darkUlin, pavilion);
      // Lampu dinding kristal hangat pada tiang depan
      if (pz > 0) {
        sph(0.022, px, 0.56, pz + 0.04, new T.MeshBasicMaterial({color: 0xffe89e}), 1, 1.2, 1, pavilion);
      }
    });
    // Pagar kuning berukir di serambi atas anjungan
    for (const sx of [-0.23, 0.23]) {
      box(0.18, 0.12, 0.025, sx, 0.29, 0.28, M.royalYellow, pavilion);
    }
    // Lengkungan Gerbang Ukiran Kerawang Cokelat-Emas (Archway foto36.jpg)
    box(0.66, 0.16, 0.03, 0, 0.72, 0.28, M.carving, pavilion);
    for (const sx of [-0.28, 0.28]) {
      box(0.12, 0.28, 0.03, sx, 0.54, 0.28, M.carving, pavilion);
    }
    // Lampu Gantung Eropa (Chandelier Kaca Warna-Warni) di bawah plafon kayu ulin (Sesuai foto36.jpg)
    cyl(0.008, 0.008, 0.14, 0, 0.74, 0.04, M.gold, 8, pavilion);
    sph(0.045, 0, 0.65, 0.04, new T.MeshBasicMaterial({color: 0xffdf80}), 1, 1.25, 1, pavilion);
    add(new C(0.055, 0.035, 0.03, 12), M.gold, 0, 0.68, 0.04, pavilion);

    // Atap Pelana Anjungan dengan Lisplang Kuning Berlubang & Mahkota Bubungan Cokelat-Merah Berukir (foto36.jpg)
    for (const s of [-1, 1]) {
      const rSlope = box(0.56, 0.035, 0.82, s * 0.22, 0.94, 0.02, M.roofShingle, pavilion);
      rSlope.rotation.z = -s * 0.48;
      const fascia = box(0.54, 0.065, 0.025, s * 0.21, 0.90, 0.42, M.royalYellow, pavilion);
      fascia.rotation.z = -s * 0.48;
      const crest = box(0.52, 0.05, 0.018, s * 0.20, 0.98, 0.42, M.carving, pavilion);
      crest.rotation.z = -s * 0.48;
    }
    // Puncak Mahkota Bulan Sabit / Sulur di Ujung Bubungan Atap Anjungan
    cyl(0.022, 0.028, 0.14, 0, 1.12, 0.42, M.carving, 10, pavilion);
    sph(0.035, 0, 1.20, 0.42, M.gold, 1, 1, 0.5, pavilion);

    // Tanggadepan Berpagar Kuning-Hijau (Tangga Kembar / Utama di foto36.jpg)
    const stairGrp = piv(0, 0, 0.30, pavilion);
    for (let st = 0; st < 5; st++) {
      box(0.26, 0.04, 0.06, 0, 0.02 + st * 0.042, 0.22 - st * 0.048, M.stone, stairGrp);
    }
    for (const sx of [-0.14, 0.14]) {
      const rail = box(0.03, 0.12, 0.28, sx, 0.14, 0.12, M.royalYellow, stairGrp);
      rail.rotation.x = 0.68;
      const railGreen = box(0.034, 0.06, 0.24, sx, 0.12, 0.12, M.emerald, stairGrp);
      railGreen.rotation.x = 0.68;
      // Tiang pangkal tangga kuning-hijau
      box(0.048, 0.16, 0.048, sx, 0.08, 0.25, M.royalYellow, stairGrp);
      box(0.052, 0.09, 0.052, sx, 0.06, 0.25, M.emerald, stairGrp);
    }

    // 3. Podium Koleksi Museum Keraton di Sisi Kanan: Singgasana Sultan & Permaisuri
    box(0.68, 0.04, 0.56, 0.90, 1.07, 0.12, M.wood);
    box(0.64, 0.015, 0.52, 0.90, 1.095, 0.12, M.velvet);
    addRoyalThrone(g, 0.75, 1.10, 0.10, 0.58, false);
    addRoyalThrone(g, 1.05, 1.10, 0.10, 0.52, false);

    plaque([
      'KERATON MATAN MULIAKERTA (1924)',
      'Masa Panembahan G. M. Saunan (1922–1942) • Kini Museum Bersejarah'
    ], 1.38, 0.36, 0.62, 1.40, -0.71);
  }

  // Kaca Pelindung Samping Etalase (Bagian depan tetap terbuka agar jelas dilihat)
  const glass = new T.MeshPhongMaterial({
    color: 0xc8e4dc, transparent: true, opacity: 0.12, shininess: 90, specular: 0xffffff, depthWrite: false, side: T.DoubleSide
  });
  [-1.32, 1.32].forEach(x => {
    const p = new T.Mesh(new T.PlaneGeometry(1.62, 1.06), glass);
    p.rotation.y = Math.PI / 2;
    p.position.set(x, 1.56, 0);
    g.add(p);
  });

  g.traverse(o => {
    if (o.isMesh && o.material !== glass) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  // Animasi Halus untuk Perahu, Air Sungai, dan Penanda Situs
  g.userData.anim = t => {
    waterTex.offset.x = (t * 0.04) % 1;
    waterTex.offset.y = Math.sin(t * 0.5) * 0.02;
    animatedBoats.forEach((b, i) => {
      b.position.y = 1.07 + Math.sin(t * 2.2 + i * 1.5) * 0.008;
      b.rotation.z = Math.sin(t * 1.8 + i) * 0.03;
    });
    animatedMarkers.forEach((m, i) => {
      m.position.y = 0.34 + Math.sin(t * 2.5 + i * 0.8) * 0.012;
    });
  };

  return g;
};
