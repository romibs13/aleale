/* First-person POV 3D Gamelan Hulu Sungai (Begamal) mini-game with animated hands & mallets. */
(() => {
  const INSTRUMENTS = [
    {
      id: 0, key: '1', altKey: 'a', name: 'Ketawak', full: 'Ketawak / Gerantuk\'ng',
      role: 'Gong Besar', hand: 'left',
      tip: 'Ketawak (gong besar) memberi dentuman rendah penanda akhir pola irama.',
      pos: [-1.62, 0, -0.78], strike: [-1.46, 0.90, -0.62], label: [-1.62, 1.56, -0.78]
    },
    {
      id: 1, key: '2', altKey: 's', name: 'Gamelan', full: 'Gamelan Melodi',
      role: 'Nada Rendah', hand: 'left',
      tip: 'Gamelan menghasilkan denting perunggu hangat pengiring dasar melodi.',
      pos: [-1.22, 0, 0.44], strike: [-1.22, 0.56, 0.44], label: [-1.36, 0.88, 0.44]
    },
    {
      id: 2, key: '3', altKey: 'd', name: 'Nong-neng', full: 'Nong-neng (Kembar)',
      role: 'Melodi Tengah', hand: 'both',
      tip: 'Sepasang Nong-neng dipukul bergantian kiri & kanan menciptakan alunan khas Begamal.',
      pos: [0.0, 0, -0.58], strike: [-0.30, 0.56, -0.58], strikeAlt: [0.30, 0.56, -0.58], label: [0.0, 0.96, -0.58]
    },
    {
      id: 3, key: '4', altKey: 'f', name: 'Ngamondi', full: 'Ngamondi',
      role: 'Nada Tinggi', hand: 'right',
      tip: 'Ngamondi berbunyi nyaring tinggi untuk memperkaya harmoni irama.',
      pos: [1.24, 0, -0.46], strike: [1.24, 0.54, -0.46], label: [1.34, 0.90, -0.46]
    },
    {
      id: 4, key: '5', altKey: 'g', name: 'Gonak\'ng', full: 'Gonak\'ng (Gendang)',
      role: 'Pengatur Tempo', hand: 'right',
      tip: 'Gonak\'ng (gendang kayu) menjaga ketukan dan semangat gerak tari Gamelan.',
      pos: [1.22, 0, 0.62], strike: [1.14, 0.56, 0.58], label: [1.34, 0.92, 0.64]
    }
  ];

  const PATTERNS = [
    { name: 'Pola 1 · Sapaan', seq: [0, 2, 4, 2, 1, 4] },
    { name: 'Pola 2 · Langkah', seq: [4, 2, 3, 2, 1, 2, 4, 0] },
    { name: 'Pola 3 · Rampai', seq: [2, 3, 4, 2, 1, 3, 2, 0] }
  ];

  const dialog = document.createElement('dialog');
  dialog.id = 'gamelan-game';
  dialog.setAttribute('aria-labelledby', 'gm-title');
  dialog.innerHTML = `
    <div class="gm-stage">
      <canvas class="gm-canvas" aria-label="Area permainan POV Gamelan Hulu Sungai"></canvas>
      <div class="gm-callouts">
        ${INSTRUMENTS.map(it => `<button class="gm-tag" data-id="${it.id}" aria-label="Pukul ${it.full}, tombol ${it.key}"><span class="gm-key">${it.key}</span>${it.name}</button>`).join('')}
        <div class="gm-target-pill" id="gm-target-pill">PUKUL SEKARANG</div>
      </div>

      <button class="gm-pill gm-mob-toggle" id="gm-mob-toggle" aria-expanded="false">📋 Pola &amp; Alat</button>

      <aside class="gm-left" id="gm-left">
        <section class="gm-paper">
          <div class="gm-paper-head">
            <h2 id="gm-title">BEGAMAL #01</h2>
            <span class="gm-sub">Dayak Krio</span>
          </div>
          <p class="gm-meta" id="gm-meta"><b>Mode:</b> Bermain Bebas<br>Ketuk langsung alat musik atau tekan tombol <b>1–5</b> untuk memukul dengan tabuh.</p>
          <div class="gm-modes" role="tablist" aria-label="Mode permainan">
            <button class="gm-mode-btn on" data-mode="free" aria-pressed="true">Bermain Bebas</button>
            <button class="gm-mode-btn" data-mode="practice" aria-pressed="false">Latihan Irama</button>
          </div>
          <div class="gm-dots" id="gm-dots" style="display:none">
            <span id="gm-step-lbl">Langkah 1/6</span>
            <div class="gm-dot-track" id="gm-dot-track"></div>
          </div>
        </section>

        <section class="gm-paper">
          <div class="gm-schema-title">
            <div id="gm-schema-heading">PERANGKAT BEGAMAL</div>
            <span id="gm-schema-sub">Tombol 1–5</span>
          </div>
          <div class="gm-pattern-bar" id="gm-pattern-bar" style="display:none">
            ${PATTERNS.map((p, i) => `<button class="gm-pat-btn${i === 0 ? ' on' : ''}" data-pat="${i}">Pola ${i + 1}</button>`).join('')}
          </div>
          <div class="gm-list">
            ${INSTRUMENTS.map(it => `<button class="gm-row" data-id="${it.id}"><span class="rk">${it.key}</span><span class="rn">${it.name}</span><span class="rt">${it.role}</span></button>`).join('')}
          </div>
          <button class="gm-action-btn alt" id="gm-demo-btn">▶ Putar Contoh Irama</button>
        </section>
      </aside>

      <aside class="gm-right">
        <div class="gm-stat-card">
          <div class="gm-stat-row"><span>🎵 Ketukan</span><b id="gm-hits">0</b></div>
          <div class="gm-stat-row"><span id="gm-score-lbl">🥁 Kombo</span><b id="gm-score">0</b></div>
        </div>
        <div class="gm-top-btns">
          <button class="gm-pill" id="gm-sound" aria-pressed="true">🔊 Suara</button>
          <button class="gm-pill close" id="gm-close" aria-label="Kembali ke koleksi">✕ Tutup</button>
        </div>
        <label class="gm-vol-box" for="gm-volume">Vol <input id="gm-volume" type="range" min="0" max="100" value="92"></label>
      </aside>

      <div class="gm-subtitle" id="gm-subtitle" role="status" aria-live="polite">
        <b>Begamal:</b> Ketuk alat musik di depanmu atau tekan tombol <b>1–5</b> untuk mulai memukul.
      </div>

      <div class="gm-dock" id="gm-dock" aria-label="Tombol cepat alat musik">
        ${INSTRUMENTS.map(it => `<button class="gm-dock-btn" data-id="${it.id}" aria-label="Pukul ${it.full}"><span class="dk">${it.key}</span><span class="dn">${it.name}</span></button>`).join('')}
      </div>

      <button class="gm-corner-btn" id="gm-info-btn" aria-expanded="false">ℹ Catatan Budaya</button>
      <div class="gm-info-pop" id="gm-info-pop">
        <strong>Kenali, Hormati, Lestarikan</strong>
        Gamelan Hulu Sungai (Begamal) adalah kesenian musik tradisional masyarakat Dayak Krio dari Desa Menyumbung, Kabupaten Ketapang. Dalam adat aslinya, penggunaan Gamelan mengikuti ketentuan adat setempat. Simulasi POV ini memakai ilustrasi visual, bunyi sintetis, dan pola latihan ilustratif untuk pengenalan budaya—bukan rekaman upacara adat.
      </div>
    </div>
  `;
  document.body.append(dialog);

  const q = s => dialog.querySelector(s);
  const qa = s => [...dialog.querySelectorAll(s)];
  const canvas = q('.gm-canvas');
  const tags = qa('.gm-tag');
  const rows = qa('.gm-row');
  const dockBtns = qa('.gm-dock-btn');
  const targetPill = q('#gm-target-pill');

  let active = false, sound = true, mode = 'free', patIdx = 0, patStep = 0;
  let hits = 0, score = 0, combo = 0, nongSide = 0, demoTimer = null, demoRunning = false;
  let audio = null, master = null, savedVolume, generation = 0;
  const voices = new Set();
  const hitTimers = new Map();
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== Web Audio Synthesizer (5 distinct Begamal instruments) ===== */
  function stopVoices() {
    voices.forEach(n => { try { n.stop(); } catch (_) { } });
    voices.clear();
  }
  async function prepareAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error('no-audio');
      if (!audio) {
        audio = new AC();
        master = audio.createGain();
        master.gain.value = (Number(q('#gm-volume').value) / 100) * 1.45;
        if (audio.createDynamicsCompressor) {
          const comp = audio.createDynamicsCompressor();
          comp.threshold.value = -10;
          comp.knee.value = 12;
          comp.ratio.value = 6;
          comp.attack.value = 0.003;
          comp.release.value = 0.18;
          master.connect(comp);
          comp.connect(audio.destination);
        } else {
          master.connect(audio.destination);
        }
      }
      if (audio.state === 'suspended') await audio.resume();
      return audio.state === 'running';
    } catch (_) {
      return false;
    }
  }

  function playNoiseBurst(t, dur, freq, level) {
    const len = Math.max(1, Math.floor(audio.sampleRate * dur));
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    const src = audio.createBufferSource();
    src.buffer = buf;
    const flt = audio.createBiquadFilter();
    flt.type = 'bandpass'; flt.frequency.setValueAtTime(freq, t); flt.Q.value = 1.4;
    const g = audio.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    voices.add(src);
    src.onended = () => { voices.delete(src); src.disconnect(); flt.disconnect(); g.disconnect(); };
    src.start(t); src.stop(t + dur + 0.02);
  }

  function synthInstrument(id, altSide) {
    if (!audio || !master) return;
    if (voices.size >= 56) stopVoices();
    const t = audio.currentTime;

    if (id === 4) {
      /* Gonak'ng (Gendang Dayak): crisp skin slap + resonant drum thump */
      const osc = audio.createOscillator(), g = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.19);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.72, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(g); g.connect(master); voices.add(osc);
      osc.onended = () => { voices.delete(osc); osc.disconnect(); g.disconnect(); };
      osc.start(t); osc.stop(t + 0.36);
      playNoiseBurst(t, 0.075, 1150, 0.42);
      return;
    }

    /* Metallic bronze instruments with realistic beating (ombak) partials */
    const specs = {
      0: { dur: 2.35, parts: [[98, 1.0], [100.5, 0.6], [147.2, 0.55], [216, 0.36], [312, 0.22]], slap: 320, slapLvl: 0.30 },
      1: { dur: 1.35, parts: [[196, 1.0], [198.2, 0.48], [294.5, 0.44], [442, 0.25], [610, 0.12]], slap: 650, slapLvl: 0.22 },
      2: altSide
        ? { dur: 0.98, parts: [[392, 1.0], [394.4, 0.42], [588, 0.36], [848, 0.18]], slap: 1200, slapLvl: 0.20 }
        : { dur: 1.05, parts: [[329.6, 1.0], [331.8, 0.42], [495, 0.38], [728, 0.19]], slap: 1050, slapLvl: 0.20 },
      3: { dur: 0.92, parts: [[493.9, 1.0], [496.5, 0.4], [742, 0.34], [1085, 0.18]], slap: 1450, slapLvl: 0.20 }
    }[id];

    specs.parts.forEach(([freq, lvl]) => {
      const osc = audio.createOscillator(), g = audio.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.38 * lvl, t + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, t + specs.dur);
      osc.connect(g); g.connect(master); voices.add(osc);
      osc.onended = () => { voices.delete(osc); osc.disconnect(); g.disconnect(); };
      osc.start(t); osc.stop(t + specs.dur + 0.03);
    });
    playNoiseBurst(t, 0.035, specs.slap, specs.slapLvl);
  }

  /* ===== 3D First-Person POV Scene (Three.js Stylized Faceted Workbench) ===== */
  let renderer, scene, camera, rafId = null, lastTs = 0, elapsed = 0, camScale = 1;
  let instMeshes = [], hitTargets = [], ripples = [], sparks = [], hands = null, targetHalo = null;
  let camKick = 0, hoverId = -1, pointerNDC = null, raycaster = null;
  const projV = new THREE.Vector3();

  function mkTex(w, h, draw, rx = 1, ry = 1) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    return t;
  }

  function buildPOVScene() {
    if (renderer) return;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2d1d12);
    scene.fog = new THREE.Fog(0x2d1d12, 9.5, 19);

    camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 35);
    camera.position.set(0, 4.15, 3.22);
    camera.lookAt(0, 0.24, -0.18);

    raycaster = new THREE.Raycaster();
    pointerNDC = new THREE.Vector2(99, 99);

    /* Warm craft-workbench studio lighting */
    scene.add(new THREE.HemisphereLight(0xffe6bd, 0x3b2416, 0.78));
    const keyLight = new THREE.DirectionalLight(0xffdca3, 1.05);
    keyLight.position.set(2.8, 6.2, 2.9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.2; keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 3.6; keyLight.shadow.camera.bottom = -3.6;
    keyLight.shadow.camera.near = 1; keyLight.shadow.camera.far = 16;
    keyLight.shadow.bias = -0.0008;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb162, 0.45);
    rimLight.position.set(-4.0, 3.5, -2.5);
    scene.add(rimLight);

    /* Materials (faceted stylized low-poly look matching reference screenshot) */
    const woodDeskTex = mkTex(512, 512, (c, W, H) => {
      c.fillStyle = '#b98249'; c.fillRect(0, 0, W, H);
      for (let r = 0; r < 6; r++) {
        c.fillStyle = r % 2 ? 'rgba(130,82,36,.22)' : 'rgba(225,180,118,.14)';
        c.fillRect(0, r * (H / 6), W, H / 6);
        c.fillStyle = 'rgba(62,36,16,.38)'; c.fillRect(0, r * (H / 6), W, 3);
      }
      for (let i = 0; i < 160; i++) {
        const y = Math.random() * H;
        c.strokeStyle = i % 2 ? 'rgba(72,42,18,.15)' : 'rgba(248,215,158,.12)';
        c.lineWidth = 1 + Math.random() * 1.5;
        c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(W * .5, y + (Math.random() - .5) * 10, W, y); c.stroke();
      }
    }, 2, 2);

    const matWeaveTex = mkTex(256, 256, (c, W, H) => {
      c.fillStyle = '#c59d61'; c.fillRect(0, 0, W, H);
      const s = 16;
      for (let y = 0; y < H; y += s) {
        for (let x = 0; x < W; x += s) {
          c.fillStyle = ((x / s + y / s) % 2) ? '#b68a4d' : '#d2ad70';
          c.fillRect(x + 1, y + 1, s - 2, s - 2);
          c.strokeStyle = 'rgba(72,48,20,.22)'; c.lineWidth = 1;
          c.strokeRect(x + .5, y + .5, s - 1, s - 1);
        }
      }
    }, 6, 4);

    const dayakBorderTex = mkTex(256, 64, (c, W, H) => {
      c.fillStyle = '#1b1410'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#d9a434'; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 6, W, 6);
      for (let i = 0; i < 8; i++) {
        const cx = 16 + i * 32;
        c.fillStyle = '#c03224';
        c.beginPath(); c.moveTo(cx, 10); c.lineTo(cx + 12, H / 2); c.lineTo(cx, H - 10); c.lineTo(cx - 12, H / 2); c.closePath(); c.fill();
        c.fillStyle = '#f2dca0';
        c.beginPath(); c.arc(cx, H / 2, 4, 0, Math.PI * 2); c.fill();
      }
    }, 6, 1);

    const std = o => new THREE.MeshStandardMaterial({ flatShading: true, ...o });
    const darkWood = std({ color: 0x4b2c1a, roughness: 0.78, metalness: 0.05 });
    const midWood = std({ color: 0x734526, roughness: 0.75, metalness: 0.04 });
    const redCloth = std({ color: 0xb52b22, roughness: 0.85 });
    const goldTrim = std({ color: 0xe3b142, roughness: 0.35, metalness: 0.62 });
    const bronzeDark = std({ color: 0xb68134, roughness: 0.36, metalness: 0.72 });
    const bronzeBright = std({ color: 0xe4b552, roughness: 0.25, metalness: 0.78 });
    const bossMetal = std({ color: 0xf4cf6e, roughness: 0.20, metalness: 0.84 });
    const drumSkin = std({ color: 0xf0dfc0, roughness: 0.82, metalness: 0.02 });
    const rattanMat = std({ color: 0xdab87b, roughness: 0.8 });

    const add = (geo, mat, x = 0, y = 0, z = 0, par = scene) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      par.add(m);
      return m;
    };

    /* Workbench surface & woven rattan Dayak mat */
    const desk = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 9), new THREE.MeshStandardMaterial({ map: woodDeskTex, roughness: 0.86 }));
    desk.position.set(0, -0.15, 0.4); desk.receiveShadow = true; scene.add(desk);

    const matMesh = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.04, 3.15), new THREE.MeshStandardMaterial({ map: matWeaveTex, roughness: 0.9 }));
    matMesh.position.set(0, 0.02, -0.05); matMesh.receiveShadow = true; scene.add(matMesh);

    const borderMat = new THREE.MeshStandardMaterial({ map: dayakBorderTex, roughness: 0.75 });
    [[5.22, 0.05, 0.14, 0, 0.03, -1.62], [5.22, 0.05, 0.14, 0, 0.03, 1.52]].forEach(b => add(new THREE.BoxGeometry(b[0], b[1], b[2]), borderMat, b[3], b[4], b[5]));
    add(new THREE.BoxGeometry(11.6, 0.45, 0.35), darkWood, 0, 0.22, -2.35);

    /* Side workbench atmosphere props (brass bowl & extra mallet on corners) */
    const bokor = new THREE.Group(); bokor.position.set(2.55, 0.04, -1.35);
    add(new THREE.CylinderGeometry(0.28, 0.16, 0.18, 10), bronzeBright, 0, 0.14, 0, bokor);
    add(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 10), bronzeDark, 0, 0.04, 0, bokor);
    scene.add(bokor);

    const spareMallet = new THREE.Group(); spareMallet.position.set(-2.45, 0.08, 0.88); spareMallet.rotation.y = 0.45;
    const spStick = add(new THREE.CylinderGeometry(0.025, 0.032, 0.78, 7), midWood, 0, 0, 0, spareMallet); spStick.rotation.z = Math.PI / 2;
    add(new THREE.SphereGeometry(0.085, 9, 7), redCloth, 0.36, 0, 0, spareMallet);
    scene.add(spareMallet);

    /* Helper: register instrument hit collider for raycasting */
    function regHit(mesh, id, altSide = 0) {
      mesh.userData.instId = id;
      mesh.userData.altSide = altSide;
      hitTargets.push(mesh);
    }

    /* Helper: sculpted bronze kettle-gong (pot + rim + gleaming central boss) */
    function buildKettle(r, h, bodyMat, par) {
      const kg = new THREE.Group(); par.add(kg);
      const pot = add(new THREE.CylinderGeometry(r * 0.86, r, h, 14), bodyMat, 0, h * 0.5, 0, kg);
      const topRim = add(new THREE.CylinderGeometry(r * 0.84, r * 0.90, 0.06, 14), bronzeBright, 0, h + 0.02, 0, kg);
      const boss = add(new THREE.SphereGeometry(r * 0.32, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), bossMetal, 0, h + 0.03, 0, kg);
      boss.scale.y = 0.82;
      return { kg, pot, topRim, boss };
    }

    instMeshes = new Array(5);

    /* [0] KETAWAK / GERANTUK'NG (Hanging Large Gong on Carved Dayak Stand) */
    {
      const g = new THREE.Group(); g.position.set(...INSTRUMENTS[0].pos); g.rotation.y = 0.34; scene.add(g);
      [-0.78, 0.78].forEach(sx => {
        add(new THREE.BoxGeometry(0.13, 1.65, 0.13), darkWood, sx, 0.84, 0, g);
        add(new THREE.BoxGeometry(0.20, 0.12, 0.62), darkWood, sx, 0.06, 0, g);
        add(new THREE.ConeGeometry(0.07, 0.18, 6), goldTrim, sx, 1.78, 0, g);
      });
      add(new THREE.BoxGeometry(1.88, 0.14, 0.15), darkWood, 0, 1.66, 0, g);
      add(new THREE.BoxGeometry(1.66, 0.05, 0.17), borderMat, 0, 1.66, 0, g);

      const swing = new THREE.Group(); swing.position.set(0, 1.59, 0); g.add(swing);
      [-0.24, 0.24].forEach(rx => add(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), redCloth, rx, -0.21, 0, swing));
      const disc = add(new THREE.CylinderGeometry(0.64, 0.60, 0.16, 18), bronzeDark, 0, -0.68, 0, swing);
      disc.rotation.x = Math.PI / 2;
      const ring = add(new THREE.TorusGeometry(0.46, 0.025, 6, 18), bronzeBright, 0, -0.68, 0.075, swing);
      const boss = add(new THREE.SphereGeometry(0.18, 12, 8), bossMetal, 0, -0.68, 0.08, swing);
      boss.scale.set(1, 1, 0.68);
      regHit(disc, 0); regHit(boss, 0);
      instMeshes[0] = { root: g, animNode: swing, boss, type: 'gong', vel: 0, ang: 0, flash: 0 };
    }

    /* [1] GAMELAN (Low-mid bronze kettle on carved wooden rancakan) */
    {
      const g = new THREE.Group(); g.position.set(...INSTRUMENTS[1].pos); g.rotation.y = 0.22; scene.add(g);
      add(new THREE.BoxGeometry(1.06, 0.26, 1.02), darkWood, 0, 0.14, 0, g);
      add(new THREE.BoxGeometry(1.09, 0.07, 1.05), borderMat, 0, 0.22, 0, g);
      add(new THREE.BoxGeometry(0.84, 0.05, 0.80), redCloth, 0, 0.28, 0, g);
      const k = buildKettle(0.43, 0.24, bronzeDark, g);
      k.kg.position.y = 0.26;
      regHit(k.pot, 1); regHit(k.topRim, 1); regHit(k.boss, 1);
      instMeshes[1] = { root: g, animNode: k.kg, boss: k.boss, type: 'kettle', bounce: 0, flash: 0, baseY: 0.26 };
    }

    /* [2] NONG-NENG (Twin bright brass kettles on carved central rancakan) */
    {
      const g = new THREE.Group(); g.position.set(...INSTRUMENTS[2].pos); scene.add(g);
      add(new THREE.BoxGeometry(1.48, 0.28, 0.78), darkWood, 0, 0.15, 0, g);
      add(new THREE.BoxGeometry(1.52, 0.08, 0.81), borderMat, 0, 0.22, 0, g);
      add(new THREE.BoxGeometry(1.32, 0.04, 0.62), redCloth, 0, 0.29, 0, g);
      [-0.64, 0.64].forEach(lx => [-0.30, 0.30].forEach(lz => add(new THREE.BoxGeometry(0.11, 0.12, 0.11), midWood, lx, 0.06, lz, g)));
      const kL = buildKettle(0.28, 0.22, bronzeBright, g); kL.kg.position.set(-0.32, 0.28, 0);
      const kR = buildKettle(0.26, 0.21, bronzeBright, g); kR.kg.position.set(0.32, 0.28, 0);
      [kL.pot, kL.topRim, kL.boss].forEach(m => regHit(m, 2, 0));
      [kR.pot, kR.topRim, kR.boss].forEach(m => regHit(m, 2, 1));
      instMeshes[2] = { root: g, animNode: kL.kg, animNodeAlt: kR.kg, boss: kL.boss, bossAlt: kR.boss, type: 'twin', bounceL: 0, bounceR: 0, flash: 0, baseY: 0.28 };
    }

    /* [3] NGAMONDI (High-pitched bronze kettle on carved circular stand) */
    {
      const g = new THREE.Group(); g.position.set(...INSTRUMENTS[3].pos); g.rotation.y = -0.24; scene.add(g);
      add(new THREE.CylinderGeometry(0.46, 0.50, 0.22, 12), darkWood, 0, 0.12, 0, g);
      add(new THREE.TorusGeometry(0.44, 0.045, 7, 14), redCloth, 0, 0.24, 0, g).rotation.x = Math.PI / 2;
      const k = buildKettle(0.36, 0.24, bronzeBright, g);
      k.kg.position.y = 0.24;
      regHit(k.pot, 3); regHit(k.topRim, 3); regHit(k.boss, 3);
      instMeshes[3] = { root: g, animNode: k.kg, boss: k.boss, type: 'kettle', bounce: 0, flash: 0, baseY: 0.24 };
    }

    /* [4] GONAK'NG (Tilted Dayak Krio wooden barrel drum with rattan lacing) */
    {
      const g = new THREE.Group(); g.position.set(...INSTRUMENTS[4].pos); g.rotation.y = -0.35; scene.add(g);
      /* X-shaped wooden cradle */
      [-0.24, 0.24].forEach(dx => {
        const leg = add(new THREE.BoxGeometry(0.09, 0.44, 0.12), darkWood, dx, 0.18, 0, g);
        leg.rotation.z = dx < 0 ? -0.45 : 0.45;
      });
      const drumPivot = new THREE.Group(); drumPivot.position.set(0, 0.42, 0); drumPivot.rotation.set(0.32, 0, 0.28); g.add(drumPivot);
      const shell = add(new THREE.CylinderGeometry(0.36, 0.28, 0.78, 12), midWood, 0, 0, 0, drumPivot);
      const rim = add(new THREE.TorusGeometry(0.36, 0.032, 7, 14), darkWood, 0, 0.39, 0, drumPivot); rim.rotation.x = Math.PI / 2;
      const head = add(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 14), drumSkin, 0, 0.395, 0, drumPivot);
      /* Decorative rattan tension laces around barrel */
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const lace = add(new THREE.CylinderGeometry(0.012, 0.012, 0.76, 5), rattanMat, Math.cos(a) * 0.33, 0, Math.sin(a) * 0.33, drumPivot);
        lace.rotation.z = (i % 2 ? 0.18 : -0.18);
      }
      regHit(shell, 4); regHit(head, 4); regHit(rim, 4);
      instMeshes[4] = { root: g, animNode: drumPivot, boss: head, type: 'drum', bounce: 0, flash: 0, baseRotX: 0.32 };
    }

    /* Target highlight 3D golden halo ring for Practice mode */
    targetHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.38, 0.48, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd55a, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    targetHalo.rotation.x = -Math.PI / 2;
    targetHalo.visible = false;
    scene.add(targetHalo);

    /* ===== Two Stylized Low-Poly First-Person Hands Holding Mallets (Tabuh) ===== */
    function createHand(side) {
      /* side = -1 (left), +1 (right) */
      const skinMain = std({ color: 0xd9a77e, roughness: 0.78, metalness: 0.02 });
      const skinShade = std({ color: 0xc48f67, roughness: 0.82, metalness: 0.02 });
      const cuffMat = std({ color: 0x2a1a12, roughness: 0.85 });

      const root = new THREE.Group();
      scene.add(root);

      /* Wrist & hand assembly (local origin = center of mallet grip) */
      const wrist = new THREE.Group();
      root.add(wrist);

      /* Mallet (Tabuh): extends forward along +Z (Object3D.lookAt aligns +Z to target) so tip lands cleanly at +0.66 */
      const mallet = new THREE.Group();
      wrist.add(mallet);
      const handle = add(new THREE.CylinderGeometry(0.024, 0.030, 0.86, 7), midWood, 0, 0, 0.26, mallet);
      handle.rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.034, 0.034, 0.05, 8), goldTrim, 0, 0, 0.56, mallet).rotation.x = Math.PI / 2;
      const tipHead = add(new THREE.SphereGeometry(0.088, 9, 7), redCloth, 0, 0, 0.66, mallet);
      tipHead.scale.set(0.95, 0.95, 1.15);

      /* Low-poly stylized palm & fingers gripping the mallet (local +X is screen-left when +Z faces forward) */
      const outX = -side;
      const palm = add(new THREE.BoxGeometry(0.24, 0.13, 0.28), skinMain, outX * 0.04, 0.01, -0.06, wrist);
      palm.rotation.z = -outX * 0.22;

      /* Thumb pressing along inner-top edge of mallet */
      const thumb1 = add(new THREE.BoxGeometry(0.065, 0.055, 0.14), skinMain, -outX * 0.07, 0.055, 0.05, wrist);
      thumb1.rotation.set(-0.18, -outX * 0.32, 0);
      const thumb2 = add(new THREE.BoxGeometry(0.055, 0.048, 0.11), skinShade, -outX * 0.04, 0.048, 0.14, wrist);
      thumb2.rotation.set(-0.28, -outX * 0.12, 0);

      /* 4 curled faceted fingers wrapping around the mallet shaft */
      for (let f = 0; f < 4; f++) {
        const fz = 0.07 - f * 0.062;
        const flen = [0.14, 0.155, 0.145, 0.12][f];
        const kn = add(new THREE.BoxGeometry(0.052, 0.055, flen), skinMain, outX * 0.11, 0.055, fz, wrist);
        kn.rotation.set(0, outX * 0.2, -outX * 0.9);
        const tip = add(new THREE.BoxGeometry(0.048, 0.048, flen * 0.8), skinShade, outX * 0.06, -0.045, fz + 0.01, wrist);
        tip.rotation.set(0, 0, outX * 0.65);
      }

      /* Forearm extending backward along -Z straight toward shoulder anchor */
      const arm = new THREE.Group();
      scene.add(arm);
      const cuff = add(new THREE.CylinderGeometry(0.125, 0.135, 0.12, 8), cuffMat, 0, 0, -0.14, arm);
      cuff.rotation.x = Math.PI / 2;
      add(new THREE.TorusGeometry(0.13, 0.015, 6, 10), goldTrim, 0, 0, -0.10, arm);
      const forearm = add(new THREE.CylinderGeometry(0.115, 0.19, 4.6, 8), skinMain, 0, 0, -2.44, arm);
      forearm.rotation.x = Math.PI / 2;
      forearm.scale.set(1.08, 0.84, 1);

      const restTip = new THREE.Vector3(side * 0.92, 1.05, 1.02);
      const baseShoulder = new THREE.Vector3(side * 1.95, 2.15, 3.65);
      return {
        side, root, wrist, arm,
        baseShoulder,
        shoulder: baseShoulder.clone(),
        restTip,
        tipPos: restTip.clone(),
        targetTip: restTip.clone(),
        strikeT: 1,
        strikeStart: restTip.clone(),
        strikeGoal: restTip.clone(),
        strikeHitFired: true,
        pendingHit: null
      };
    }

    hands = { left: createHand(-1), right: createHand(1), lastHand: 'right' };

    /* Visual shockwave ring & spark particle spawners */
    const ringGeo = new THREE.RingGeometry(0.08, 0.16, 20);
    const sparkGeo = new THREE.OctahedronGeometry(0.045, 0);
    hands.spawnFX = (pos, color = 0xffdc6b) => {
      const rMat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
      const rm = new THREE.Mesh(ringGeo, rMat);
      rm.position.set(pos[0], pos[1] + 0.03, pos[2]);
      rm.rotation.x = -Math.PI / 2;
      scene.add(rm);
      ripples.push({ mesh: rm, age: 0, maxAge: 0.45 });

      const count = reducedMotion ? 3 : 8;
      for (let i = 0; i < count; i++) {
        const sm = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff2b0 : 0xffb838, transparent: true, opacity: 1 }));
        sm.position.set(pos[0], pos[1] + 0.05, pos[2]);
        const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const spd = 0.7 + Math.random() * 1.1;
        scene.add(sm);
        sparks.push({ mesh: sm, vx: Math.cos(ang) * spd, vy: 1.4 + Math.random() * 1.2, vz: Math.sin(ang) * spd, age: 0, maxAge: 0.42 + Math.random() * 0.2 });
      }
    };
  }

  function resize3D() {
    if (!renderer || !camera) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
    const aspect = w / h;
    /* Widen vertical FOV on narrow portrait phones so all 5 instruments + both POV hands fit cleanly */
    const fov = aspect < 1.15 ? THREE.MathUtils.clamp(45 + (1.15 - aspect) * 24, 45, 62) : 45;
    const tanHalfH = Math.tan(THREE.MathUtils.degToRad(fov * 0.5)) * aspect;
    camScale = aspect < 1.15 ? THREE.MathUtils.clamp(2.26 / (5.18 * tanHalfH), 1, 1.62) : 1;
    camera.fov = fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    if (hands) {
      const extra = Math.max(0, camScale - 1);
      [hands.left, hands.right].forEach(hand => {
        if (!hand || !hand.baseShoulder) return;
        hand.shoulder.set(
          hand.baseShoulder.x + hand.side * extra * 1.15,
          hand.baseShoulder.y + extra * 2.1,
          hand.baseShoulder.z + extra * 2.7
        );
      });
    }
    if (scene && scene.fog) {
      scene.fog.near = 9.5 * camScale;
      scene.fog.far = 19 * camScale;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, aspect < 1 ? 1.75 : 2));
    renderer.setSize(w, h, false);
    updateProjectedLabels();
  }

  /* ===== Gameplay Logic & Hand Strike Orchestration ===== */
  function setSubtitle(html) { q('#gm-subtitle').innerHTML = html; }

  function updateHUD() {
    q('#gm-hits').textContent = String(hits);
    q('#gm-score-lbl').textContent = mode === 'practice' ? '⭐ Skor' : '🥁 Kombo';
    q('#gm-score').textContent = String(mode === 'practice' ? score : combo);

    const isPractice = mode === 'practice';
    q('#gm-dots').style.display = isPractice ? 'flex' : 'none';
    q('#gm-pattern-bar').style.display = isPractice ? 'flex' : 'none';
    q('#gm-schema-heading').textContent = isPractice ? 'POLA IRAMA' : 'PERANGKAT BEGAMAL';
    q('#gm-schema-sub').textContent = isPractice ? PATTERNS[patIdx].name : 'Tombol 1–5';
    q('#gm-demo-btn').textContent = demoRunning ? '⏹ Hentikan Contoh' : (isPractice ? '▶ Putar Contoh Pola' : '▶ Putar Contoh Irama');

    if (isPractice) {
      const seq = PATTERNS[patIdx].seq;
      const targetId = seq[patStep];
      q('#gm-meta').innerHTML = `<b>Mode:</b> Latihan Irama<br>Pukul <b>[${targetId + 1}] ${INSTRUMENTS[targetId].name}</b> mengikuti sorotan emas!`;
      q('#gm-step-lbl').textContent = `Langkah ${patStep + 1}/${seq.length}`;
      q('#gm-dot-track').innerHTML = seq.map((_, i) => `<i class="gm-dot${i < patStep ? ' done' : i === patStep ? ' cur' : ''}"></i>`).join('');

      tags.forEach((t, i) => t.classList.toggle('is-target', i === targetId));
      rows.forEach((r, i) => r.classList.toggle('is-target', i === targetId));
      dockBtns.forEach((b, i) => b.classList.toggle('is-target', i === targetId));
      if (targetHalo) {
        const p = INSTRUMENTS[targetId].pos;
        targetHalo.position.set(p[0], 0.06, p[2]);
        targetHalo.visible = true;
      }
      targetPill.style.display = 'block';
    } else {
      q('#gm-meta').innerHTML = `<b>Mode:</b> Bermain Bebas<br>Ketuk langsung alat musik atau tekan tombol <b>1–5</b> untuk memukul dengan tabuh.`;
      tags.forEach(t => t.classList.remove('is-target'));
      rows.forEach(r => r.classList.remove('is-target'));
      dockBtns.forEach(b => b.classList.remove('is-target'));
      if (targetHalo) targetHalo.visible = false;
      targetPill.style.display = 'none';
    }
  }

  function stopDemo() {
    demoRunning = false;
    if (demoTimer) { clearTimeout(demoTimer); demoTimer = null; }
    updateHUD();
  }

  function runDemo() {
    if (demoRunning) { stopDemo(); setSubtitle('Contoh irama dihentikan. Giliran kamu memukul!'); return; }
    demoRunning = true;
    updateHUD();
    const seq = PATTERNS[patIdx].seq;
    let i = 0;
    setSubtitle(`<b>Memutar contoh:</b> ${PATTERNS[patIdx].name} — perhatikan gerakan tabuh kiri & kanan!`);
    const next = () => {
      if (!active || !demoRunning) return;
      strike(seq[i], true);
      i++;
      if (i < seq.length) demoTimer = setTimeout(next, 520);
      else demoTimer = setTimeout(() => { demoRunning = false; updateHUD(); setSubtitle('Contoh selesai! Sekarang coba pukul alat musik sesuai iramamu.'); }, 680);
    };
    next();
  }

  async function triggerImpact(id, altSide, isDemo) {
    const it = INSTRUMENTS[id];
    const mesh = instMeshes[id];
    const fxPos = (id === 2 && altSide && it.strikeAlt) ? it.strikeAlt : it.strike;

    /* 3D recoil & FX */
    if (mesh) {
      mesh.flash = 1.0;
      if (mesh.type === 'gong') mesh.vel = -2.4;
      else if (mesh.type === 'twin') { if (altSide) mesh.bounceR = 1; else mesh.bounceL = 1; }
      else mesh.bounce = 1;
    }
    if (hands && hands.spawnFX) hands.spawnFX(fxPos, id === 0 ? 0xffa838 : 0xffe073);
    if (!reducedMotion) camKick = Math.min(0.14, camKick + (id === 0 || id === 4 ? 0.08 : 0.04));

    /* UI highlight flash */
    clearTimeout(hitTimers.get(id));
    tags[id].classList.add('is-hit');
    rows[id].classList.add('is-hit');
    dockBtns[id].classList.add('is-hit');
    hitTimers.set(id, setTimeout(() => {
      tags[id].classList.remove('is-hit');
      rows[id].classList.remove('is-hit');
      dockBtns[id].classList.remove('is-hit');
    }, 200));

    /* Audio */
    if (sound) {
      const tok = generation;
      if (await prepareAudio() && active && sound && tok === generation) {
        synthInstrument(id, altSide);
      }
    }

    if (isDemo) return;

    hits++;
    if (mode === 'practice') {
      const seq = PATTERNS[patIdx].seq;
      const expected = seq[patStep];
      if (id === expected) {
        combo++;
        score += 100 + Math.min(50, combo * 10);
        patStep++;
        if (patStep >= seq.length) {
          patStep = 0;
          setSubtitle(`<b>Sempurna!</b> ${PATTERNS[patIdx].name} selesai! Lanjut pola berikutnya atau ulangi.`);
          patIdx = (patIdx + 1) % PATTERNS.length;
          qa('.gm-pat-btn').forEach((b, bi) => b.classList.toggle('on', bi === patIdx));
        } else {
          const nxt = INSTRUMENTS[seq[patStep]];
          setSubtitle(`<b>Tepat! (${it.name})</b> Lanjutkan ke <b>[${nxt.key}] ${nxt.name}</b>.`);
        }
      } else {
        combo = 0;
        const exp = INSTRUMENTS[expected];
        setSubtitle(`Kamu memukul <b>${it.name}</b> — target saat ini <b>[${exp.key}] ${exp.name}</b>.`);
      }
    } else {
      combo++;
      setSubtitle(`<b>${it.full}:</b> ${it.tip}`);
    }
    updateHUD();
  }

  function strike(id, isDemo = false, forcedAlt = null) {
    if (!active || id < 0 || id >= INSTRUMENTS.length) return;
    if (!isDemo && demoRunning) stopDemo();

    const it = INSTRUMENTS[id];
    let altSide = 0;
    let handKey = it.hand;
    if (id === 2) {
      altSide = forcedAlt !== null ? forcedAlt : (nongSide++ % 2);
      handKey = altSide === 0 ? 'left' : 'right';
    }
    const goalArr = (id === 2 && altSide && it.strikeAlt) ? it.strikeAlt : it.strike;

    if (hands) {
      const h = hands[handKey];
      h.strikeStart.copy(h.tipPos);
      h.strikeGoal.set(goalArr[0], goalArr[1], goalArr[2]);
      h.strikeT = 0;
      h.strikeHitFired = false;
      h.pendingHit = () => triggerImpact(id, altSide, isDemo);
      hands.lastHand = handKey;
    } else {
      triggerImpact(id, altSide, isDemo);
    }
  }

  /* ===== 3D Render Loop & Hand Inverse-Kinematics ===== */
  function updateHand(h, dt, t) {
    /* Idle breathing + subtle hover tracking */
    const idleX = Math.sin(t * 1.4 + h.side) * 0.03;
    const idleY = Math.cos(t * 1.9 + h.side) * 0.025;
    let desired = h.restTip.clone().add(new THREE.Vector3(idleX, idleY, 0));

    if (hoverId >= 0) {
      const it = INSTRUMENTS[hoverId];
      const match = (it.hand === 'left' && h.side < 0) || (it.hand === 'right' && h.side > 0) || (it.hand === 'both' && ((nongSide % 2 === 0 && h.side < 0) || (nongSide % 2 === 1 && h.side > 0)));
      if (match) {
        const gArr = (hoverId === 2 && h.side > 0 && it.strikeAlt) ? it.strikeAlt : it.strike;
        desired.set(
          THREE.MathUtils.lerp(h.restTip.x, gArr[0], 0.55),
          THREE.MathUtils.lerp(h.restTip.y, gArr[1] + 0.42, 0.55),
          THREE.MathUtils.lerp(h.restTip.z, gArr[2] + 0.22, 0.55)
        );
      }
    }

    let wristPitch = -0.18;
    if (h.strikeT < 1) {
      h.strikeT = Math.min(1, h.strikeT + dt / 0.27);
      const p = h.strikeT;
      if (p < 0.36) {
        /* Swift wind-up and strike down onto the bronze boss / drumhead */
        const u = p / 0.36;
        const ease = u * u * (3 - 2 * u);
        h.tipPos.lerpVectors(h.strikeStart, h.strikeGoal, ease);
        h.tipPos.y += Math.sin(u * Math.PI) * 0.44;
        wristPitch = -0.35 + u * 0.62;
      } else {
        if (!h.strikeHitFired) {
          h.strikeHitFired = true;
          if (h.pendingHit) { const fn = h.pendingHit; h.pendingHit = null; fn(); }
        }
        /* Natural rebound lift and return to hover/rest */
        const u = (p - 0.36) / 0.64;
        const ease = 1 - Math.pow(1 - u, 2.2);
        h.tipPos.lerpVectors(h.strikeGoal, desired, ease);
        h.tipPos.y += Math.sin(u * Math.PI) * 0.26;
        wristPitch = 0.27 * (1 - u) - 0.18 * u;
      }
    } else {
      h.tipPos.lerp(desired, Math.min(1, dt * 10));
    }

    /* Position hand so mallet tip (local z = +0.66) lands exactly on h.tipPos while forearm (-Z) stays anchored to shoulder */
    const dir = new THREE.Vector3().subVectors(h.shoulder, h.tipPos).normalize();
    const gripPos = h.tipPos.clone().addScaledVector(dir, 0.66);
    h.root.position.copy(gripPos);
    h.root.lookAt(h.tipPos);
    h.wrist.rotation.x = wristPitch;
    h.wrist.rotation.z = h.side * 0.16;

    h.arm.position.copy(gripPos);
    h.arm.lookAt(h.tipPos);
  }

  function updateProjectedLabels() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const mobile = w <= 940 || h <= 560;
    const minY = mobile ? (w <= 540 ? 78 : 58) : 34;
    const maxY = h - (mobile ? (w <= 640 ? 142 : 84) : 64);
    INSTRUMENTS.forEach((it, i) => {
      projV.set(it.label[0], it.label[1], it.label[2]).project(camera);
      const halfW = Math.min(64, Math.max(36, (tags[i].offsetWidth || 88) * 0.5));
      const sx = THREE.MathUtils.clamp((projV.x * 0.5 + 0.5) * w, halfW + 6, Math.max(halfW + 6, w - halfW - 6));
      const sy = THREE.MathUtils.clamp((-projV.y * 0.5 + 0.5) * h, minY, Math.max(minY, maxY));
      tags[i].style.left = sx + 'px';
      tags[i].style.top = sy + 'px';
    });

    if (mode === 'practice') {
      const targetId = PATTERNS[patIdx].seq[patStep];
      const it = INSTRUMENTS[targetId];
      projV.set(it.label[0], it.label[1] + 0.22, it.label[2]).project(camera);
      const sx = THREE.MathUtils.clamp((projV.x * 0.5 + 0.5) * w, 68, Math.max(68, w - 68));
      const sy = THREE.MathUtils.clamp((-projV.y * 0.5 + 0.5) * h - 18, minY - 10, Math.max(minY, maxY));
      targetPill.style.left = sx + 'px';
      targetPill.style.top = sy + 'px';
    }
  }

  function animate(ts) {
    if (!active) { rafId = null; return; }
    rafId = requestAnimationFrame(animate);
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    elapsed += dt;

    /* Subtle POV breathing & impact kick */
    camKick = Math.max(0, camKick - dt * 0.55);
    const swayX = reducedMotion ? 0 : Math.sin(elapsed * 0.65) * 0.04;
    const swayY = reducedMotion ? 0 : Math.cos(elapsed * 0.9) * 0.025;
    const aspect = canvas.clientHeight ? canvas.clientWidth / canvas.clientHeight : 1;
    const tgtX = aspect < 0.85 ? -0.10 : 0;
    const tgtY = aspect < 0.85 ? 0.14 : 0.24;
    const tgtZ = aspect < 0.85 ? -0.12 : -0.18;
    const baseCamY = tgtY + (4.15 - tgtY) * camScale;
    const baseCamZ = tgtZ + (3.22 - tgtZ) * camScale;
    camera.position.set(tgtX + swayX, baseCamY + swayY - camKick * 0.45, baseCamZ + camKick * 0.25);
    camera.lookAt(tgtX, tgtY, tgtZ);

    /* Update instrument vibrations / gong swing */
    instMeshes.forEach(m => {
      if (!m) return;
      if (m.flash > 0) m.flash = Math.max(0, m.flash - dt * 3.8);
      if (m.type === 'gong') {
        m.vel += (-18 * m.ang - 2.6 * m.vel) * dt;
        m.ang += m.vel * dt;
        m.animNode.rotation.x = m.ang;
      } else if (m.type === 'kettle') {
        if (m.bounce > 0) m.bounce = Math.max(0, m.bounce - dt * 5.2);
        const s = 1 + Math.sin(m.bounce * Math.PI * 3) * 0.045 * m.bounce;
        m.animNode.scale.set(s, 1 / s, s);
        m.animNode.position.y = m.baseY - Math.sin(m.bounce * Math.PI) * 0.025;
      } else if (m.type === 'twin') {
        if (m.bounceL > 0) m.bounceL = Math.max(0, m.bounceL - dt * 5.4);
        if (m.bounceR > 0) m.bounceR = Math.max(0, m.bounceR - dt * 5.4);
        const sL = 1 + Math.sin(m.bounceL * Math.PI * 3) * 0.05 * m.bounceL;
        const sR = 1 + Math.sin(m.bounceR * Math.PI * 3) * 0.05 * m.bounceR;
        m.animNode.scale.set(sL, 1 / sL, sL);
        m.animNodeAlt.scale.set(sR, 1 / sR, sR);
      } else if (m.type === 'drum') {
        if (m.bounce > 0) m.bounce = Math.max(0, m.bounce - dt * 6.5);
        m.animNode.rotation.x = m.baseRotX + Math.sin(m.bounce * Math.PI * 2) * 0.07 * m.bounce;
        const sc = 1 + Math.sin(m.bounce * Math.PI * 2) * 0.04 * m.bounce;
        m.boss.scale.set(sc, 1, sc);
      }
    });

    /* Target halo pulse */
    if (targetHalo && targetHalo.visible) {
      const p = 1 + Math.sin(elapsed * 5.5) * 0.1;
      targetHalo.scale.set(p, p, 1);
      targetHalo.material.opacity = 0.65 + Math.sin(elapsed * 5.5) * 0.25;
    }

    /* Hands IK */
    if (hands) {
      updateHand(hands.left, dt, elapsed);
      updateHand(hands.right, dt, elapsed);
    }

    /* Ripples & spark particles */
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i]; r.age += dt;
      if (r.age >= r.maxAge) { scene.remove(r.mesh); r.mesh.material.dispose(); ripples.splice(i, 1); continue; }
      const u = r.age / r.maxAge;
      const sc = 1 + u * 4.4;
      r.mesh.scale.set(sc, sc, 1);
      r.mesh.material.opacity = 0.9 * (1 - u);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.age += dt;
      if (s.age >= s.maxAge) { scene.remove(s.mesh); s.mesh.material.dispose(); sparks.splice(i, 1); continue; }
      s.vy -= 5.2 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.rotation.x += 6 * dt; s.mesh.rotation.y += 8 * dt;
      const u = s.age / s.maxAge;
      s.mesh.scale.setScalar(1 - u * 0.7);
      s.mesh.material.opacity = 1 - u;
    }

    renderer.render(scene, camera);
    updateProjectedLabels();
  }

  /* ===== Input Handling (3D Raycast, Projected Tags, List Rows, Keyboard) ===== */
  function pickInstrument(e) {
    if (!camera || !raycaster) return null;
    const rect = canvas.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const res = raycaster.intersectObjects(hitTargets, false);
    if (!res.length) return null;
    return { id: res[0].object.userData.instId, altSide: res[0].object.userData.altSide };
  }

  canvas.addEventListener('pointermove', e => {
    if (!active || e.pointerType !== 'mouse') return;
    const hit = pickInstrument(e);
    hoverId = hit ? hit.id : -1;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', e => {
    if (!active || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const hit = pickInstrument(e);
    if (hit) strike(hit.id, false, hit.id === 2 ? hit.altSide : null);
  });

  tags.forEach(t => {
    const id = Number(t.dataset.id);
    t.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); strike(id); });
    t.addEventListener('click', e => { if (e.detail === 0) strike(id); });
  });

  rows.forEach(r => {
    const id = Number(r.dataset.id);
    r.addEventListener('click', () => strike(id));
  });

  dockBtns.forEach(b => {
    const id = Number(b.dataset.id);
    b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); strike(id); });
    b.addEventListener('click', e => { if (e.detail === 0) strike(id); });
  });

  qa('.gm-mode-btn').forEach(btn => {
    btn.onclick = () => {
      stopDemo();
      mode = btn.dataset.mode;
      patStep = 0; combo = 0;
      qa('.gm-mode-btn').forEach(b => {
        const on = b.dataset.mode === mode;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      updateHUD();
      setSubtitle(mode === 'practice'
        ? `<b>Latihan Irama (${PATTERNS[patIdx].name}):</b> Ikuti sorotan emas pada alat musik!`
        : '<b>Mode Bermain Bebas:</b> Ketuk alat musik mana saja atau tekan tombol <b>1–5</b>.');
    };
  });

  qa('.gm-pat-btn').forEach(btn => {
    btn.onclick = () => {
      stopDemo();
      patIdx = Number(btn.dataset.pat);
      patStep = 0; combo = 0;
      qa('.gm-pat-btn').forEach((b, i) => b.classList.toggle('on', i === patIdx));
      updateHUD();
      setSubtitle(`<b>${PATTERNS[patIdx].name}:</b> Pukul alat yang ditandai sorotan merah/emas.`);
    };
  });

  q('#gm-demo-btn').onclick = runDemo;
  q('#gm-volume').addEventListener('input', () => {
    if (master) master.gain.value = (Number(q('#gm-volume').value) / 100) * 1.45;
  });

  q('#gm-sound').onclick = () => {
    sound = !sound; generation++;
    q('#gm-sound').setAttribute('aria-pressed', String(sound));
    q('#gm-sound').textContent = sound ? '🔊 Suara' : '🔇 Bisu';
    if (sound) { prepareAudio(); setSubtitle('Suara alat musik <b>aktif</b>. Ketuk alat untuk memukul.'); }
    else { stopVoices(); setSubtitle('Suara alat musik <b>dimatikan</b>.'); }
  };

  q('#gm-info-btn').onclick = () => {
    const on = q('#gm-info-pop').classList.toggle('on');
    q('#gm-info-btn').setAttribute('aria-expanded', String(on));
  };

  q('#gm-mob-toggle').onclick = () => {
    const on = q('#gm-left').classList.toggle('mob-open');
    q('#gm-mob-toggle').setAttribute('aria-expanded', String(on));
  };

  q('#gm-close').onclick = () => dialog.close();

  dialog.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    const idx = INSTRUMENTS.findIndex(it => it.key === k || it.altKey === k);
    if (idx >= 0) {
      e.preventDefault();
      if (!e.repeat) strike(idx);
    }
  });

  ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'click'].forEach(type =>
    dialog.addEventListener(type, e => e.stopPropagation())
  );

  window.addEventListener('resize', () => { if (active) resize3D(); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (active) resize3D(); });
  window.addEventListener('orientationchange', () => { if (active) setTimeout(() => { if (active) resize3D(); }, 180); });

  dialog.addEventListener('close', () => {
    active = false;
    stopDemo();
    generation++;
    hitTimers.forEach(clearTimeout); hitTimers.clear();
    stopVoices();
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (audio) audio.suspend().catch(() => { });
    if (typeof bgm !== 'undefined' && savedVolume !== undefined) bgm.volume = savedVolume;
    q('#gm-info-pop').classList.remove('on');
    q('#gm-left').classList.remove('mob-open');
    if (typeof show === 'function' && typeof EXHIBITS !== 'undefined') {
      show(EXHIBITS.find(e => e.id === 'd8'));
      const btn = document.getElementById('cgamelan');
      if (btn) btn.focus();
    }
  });

  window.openGamelanGame = () => {
    if (typeof closeDlg === 'function') closeDlg();
    if (typeof closeCard === 'function') closeCard();
    if (typeof open !== 'undefined') open = true;
    if (typeof keys !== 'undefined') for (const k in keys) keys[k] = 0;
    if (typeof bgm !== 'undefined') { savedVolume = bgm.volume; bgm.volume = 0; }

    stopDemo();
    hits = 0; score = 0; combo = 0; patStep = 0; hoverId = -1; lastTs = 0;
    active = true;
    dialog.showModal();
    buildPOVScene();
    resize3D();
    requestAnimationFrame(() => { if (active) resize3D(); });
    updateHUD();
    setSubtitle(sound
      ? '<b>Begamal:</b> Ketuk alat musik di depanmu atau tekan tombol <b>1–5</b> untuk memukul dengan tabuh.'
      : 'Suara alat musik nonaktif. Klik <b>🔇 Bisu</b> di kanan atas untuk mengaktifkan.');
    if (!rafId) rafId = requestAnimationFrame(animate);
    q('#gm-close').focus({ preventScroll: true });
  };
})();
