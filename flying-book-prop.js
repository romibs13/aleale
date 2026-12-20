/* ============================================================================
 * FlyingBookProp — Objek 3D Buku Terbang Kuno (Interactive Floating Tome)
 * ============================================================================
 * Modul terpisah untuk merender & menganimasikan Buku Terbang Kuno di sudut
 * kosong area Lobi Museum Virtual Ketapang (Three.js r128).
 *
 * Fitur utama:
 * - Buku 3D prosedural bersampul hijau zamrud tua & kulit cokelat berornamen
 *   ukiran emas Nusantara, terbuka ~120 derajat dengan lembaran melengkung alami.
 * - Siap diganti dengan aset eksternal `.glb` lewat opsi `glbUrl` atau metode
 *   `loadCustomModel(url)` tanpa mengubah animasi, VFX, maupun trigger proximity.
 * - Animasi melayang (sine wave) di ketinggian ~1.4 m + lembaran berkibar lembut.
 * - Partikel debu/kunang-kunang emas naik dari tengah halaman.
 * - PointLight emas hangat menerangi dinding kayu sudut ruangan.
 * - Lingkaran sihir / cincin ornamen emas berputar di lantai bawah buku.
 * - Teks billboard melayang "HERITAGE CHALLENGE" bercahaya emas.
 * - Deteksi jarak dekat pemain (proximity): buku naik lebih tinggi & cahaya menguat.
 * ============================================================================ */

(function (global) {
  'use strict';

  class FlyingBookProp {
    /**
     * @param {object} THREE - Namespace Three.js (r128)
     * @param {object} options
     * @param {{x:number, y:number, z:number}} options.position
     *   Koordinat dunia (x, y, z) titik lantai tepat di bawah buku terbang.
     *   - x: posisi horizontal kiri/kanan pada scene museum (dikonversi via MX(lx))
     *   - y: elevasi permukaan lantai Lobi (biasanya RH = 1.2)
     *   - z: posisi kedalaman depan/belakang pada scene museum (dikonversi via MZ(lz))
     * @param {number} [options.rotationY=0.72*Math.PI] Arah hadap buku (radian)
     * @param {number} [options.hoverHeight=1.4] Ketinggian melayang buku dari lantai (meter)
     * @param {number} [options.proximityRadius=2.75] Radius interaksi proximity (meter)
     * @param {string|null} [options.glbUrl=null] Opsional: path file .glb untuk mengganti mesh prosedural
     * @param {string} [options.title='HERITAGE CHALLENGE'] Judul teks billboard
     * @param {string} [options.subtitle='Bekesah Sejarah'] Subjudul teks billboard
     */
    constructor(THREE, options = {}) {
      this.THREE = THREE;

      /* ===== KONFIGURASI KOORDINAT & PARAMETER POSISI (x, y, z) ===== */
      const pos = options.position || { x: -5.67, y: 1.2, z: 3.01 };
      this.position = new THREE.Vector3(pos.x, pos.y, pos.z);
      this.rotationY = typeof options.rotationY === 'number' ? options.rotationY : Math.PI * 0.72;
      this.hoverHeight = typeof options.hoverHeight === 'number' ? options.hoverHeight : 1.4;
      this.proximityRadius = typeof options.proximityRadius === 'number' ? options.proximityRadius : 2.75;
      this.titleText = options.title || 'HERITAGE CHALLENGE';
      this.subtitleText = options.subtitle || 'Bekesah Sejarah';
      this.floorLabel = options.floorLabel || 'Lantai 1';
      this.promptLabel = options.promptLabel || '[E] Mulai Tantangan';


      /* Root group ditempatkan pada koordinat lantai (x, y, z) */
      this.group = new THREE.Group();
      this.group.name = 'flying-book-heritage-challenge';
      this.group.position.copy(this.position);

      /* Pivot buku agar mudah dianimasikan & mudah diganti model .glb */
      this.bookPivot = new THREE.Group();
      this.bookPivot.position.set(0, this.hoverHeight, 0);
      this.bookPivot.rotation.y = this.rotationY;
      this.group.add(this.bookPivot);

      this.bookVisualRoot = new THREE.Group();
      this.bookPivot.add(this.bookVisualRoot);

      /* State animasi, kunci progres, & proximity */
      this.locked = !!options.locked;
      this.lockProgress = {
        done: typeof options.doneCount === 'number' ? options.doneCount : 0,
        total: typeof options.totalCount === 'number' ? options.totalCount : 22
      };
      this.proximityBlend = 0; // 0 = jauh, 1 = pemain dekat
      this.isNear = false;
      this.distance = Infinity;
      this.flutterLeaves = [];
      this.clickableMeshes = [];

      /* Bangun seluruh komponen visual & VFX */
      this._buildProceduralBook();
      this._buildLighting();
      this._buildFloorMagicCircle();
      this._buildGoldParticles();
      this._buildLockSeal();
      this._buildTitleBillboard();
      this.setLockState(this.locked, this.lockProgress.done, this.lockProgress.total);

      /* Jika pengguna menyediakan file .glb eksternal, muat & ganti mesh prosedural */
      if (options.glbUrl) {
        this.loadCustomModel(options.glbUrl);
      }
    }

    /* ------------------------------------------------------------------------
     * Tekstur Canvas: Sampul Kulit Hijau Zamrud & Ornamen Ukiran Emas Nusantara
     * ------------------------------------------------------------------------ */
    _createCoverTexture() {
      const THREE = this.THREE;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');

      /* Dasar kulit hijau zamrud tua dengan gradasi cokelat kulit di tepi */
      const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 340);
      grad.addColorStop(0, '#1d4d3c');
      grad.addColorStop(0.65, '#15382c');
      grad.addColorStop(1, '#2f1c11');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      /* Serat halus kulit kuno */
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,228,168,0.05)';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 2);
      }

      /* Bingkai garis emas berganda */
      ctx.strokeStyle = '#E8B949';
      ctx.lineWidth = 10;
      ctx.strokeRect(26, 26, 460, 460);
      ctx.lineWidth = 3;
      ctx.strokeRect(44, 44, 424, 424);

      /* Ornamen ukiran sudut Nusantara (motif pucuk rebung & sulur) */
      const drawCorner = (cx, cy, sx, sy) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        ctx.fillStyle = '#E8B949';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(82, 0);
        ctx.lineTo(68, 16);
        ctx.lineTo(16, 16);
        ctx.lineTo(16, 68);
        ctx.lineTo(0, 82);
        ctx.closePath();
        ctx.fill();

        /* Sulur ukir kecil */
        ctx.strokeStyle = '#f9df92';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(36, 36, 18, Math.PI, Math.PI * 1.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(36, 36, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawCorner(26, 26, 1, 1);
      drawCorner(486, 26, -1, 1);
      drawCorner(26, 486, 1, -1);
      drawCorner(486, 486, -1, -1);

      /* Medali tengah emas bermotif belah ketupat Melayu/Dayak */
      ctx.save();
      ctx.translate(256, 256);
      ctx.strokeStyle = '#E8B949';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -88);
      ctx.lineTo(74, 0);
      ctx.lineTo(0, 88);
      ctx.lineTo(-74, 0);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = 'rgba(232, 185, 73, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f5d77f';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      return tex;
    }

    /* ------------------------------------------------------------------------
     * Tekstur Canvas: Halaman Perkamen Kuno dengan Ilustrasi & Aksara Hias
     * ------------------------------------------------------------------------ */
    _createPageTexture(side) {
      const THREE = this.THREE;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 640;
      const ctx = c.getContext('2d');

      /* Kertas perkamen hangat dengan bayangan lipatan tengah */
      const grad = side === 'left'
        ? ctx.createLinearGradient(0, 0, 512, 0)
        : ctx.createLinearGradient(512, 0, 0, 0);
      grad.addColorStop(0, '#ead4a7');
      grad.addColorStop(0.14, '#f5e6c8');
      grad.addColorStop(0.84, '#f3e1bd');
      grad.addColorStop(1, '#c3a26f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 640);

      /* Bintik kertas tua */
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(92,62,30,0.06)' : 'rgba(255,250,235,0.08)';
        ctx.fillRect(Math.random() * 512, Math.random() * 640, 3, 3);
      }

      /* Bingkai tipis emas & tinta cokelat */
      ctx.strokeStyle = 'rgba(138, 92, 36, 0.55)';
      ctx.lineWidth = 4;
      ctx.strokeRect(32, 36, 448, 568);
      ctx.strokeStyle = 'rgba(232, 185, 73, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 46, 428, 548);

      if (side === 'left') {
        /* Ilustrasi kompas / lambang sejarah Ketapang di halaman kiri */
        ctx.fillStyle = '#5a361a';
        ctx.font = 'bold 28px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('KRONIK KETAPANG', 256, 108);

        /* Emblem bulat emas */
        ctx.save();
        ctx.translate(256, 250);
        ctx.strokeStyle = '#b98225';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 82, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(232, 185, 73, 0.22)';
        ctx.fill();

        /* Bintang 8 penjuru / pucuk rebung */
        ctx.fillStyle = '#1E3F32';
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          ctx.beginPath();
          ctx.moveTo(0, -64);
          ctx.lineTo(13, -18);
          ctx.lineTo(-13, -18);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#E8B949';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        /* Baris naskah kaligrafi simulasi */
        ctx.fillStyle = 'rgba(72, 44, 22, 0.65)';
        for (let r = 0; r < 6; r++) {
          const w = r === 5 ? 240 : 340 - (r % 2) * 28;
          ctx.fillRect(86, 388 + r * 28, w, 7);
        }
      } else {
        /* Halaman kanan: Judul bab & baris teks kuno bercahaya */
        ctx.fillStyle = '#1E3F32';
        ctx.font = 'bold 26px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('WAWASAN BUDAYA', 256, 108);

        /* Huruf inisial berbingkai emas */
        ctx.fillStyle = '#1E3F32';
        ctx.fillRect(72, 140, 74, 74);
        ctx.strokeStyle = '#E8B949';
        ctx.lineWidth = 4;
        ctx.strokeRect(72, 140, 74, 74);
        ctx.fillStyle = '#f8e094';
        ctx.font = 'bold 48px Georgia, serif';
        ctx.fillText('B', 109, 194);

        ctx.fillStyle = 'rgba(72, 44, 22, 0.68)';
        for (let r = 0; r < 3; r++) {
          ctx.fillRect(164, 152 + r * 24, 272 - r * 14, 7);
        }
        for (let r = 0; r < 9; r++) {
          const y = 248 + r * 30;
          const w = r === 8 ? 220 : 364 - ((r * 37) % 42);
          ctx.fillRect(72, y, w, 7);
        }
        /* Garis hias emas bawah */
        ctx.fillStyle = '#d39f34';
        ctx.fillRect(156, 542, 200, 4);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      return tex;
    }

    /* ------------------------------------------------------------------------
     * Membuat Geometri Halaman Melengkung Alami (Curved Page Mesh)
     * ------------------------------------------------------------------------ */
    _createCurvedPageGeometry(width, height, sideSign) {
      const THREE = this.THREE;
      const geo = new THREE.PlaneGeometry(width, height, 14, 4);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i); // [-width/2, +width/2]
        /* u = 0 di punggung buku, u = 1 di ujung luar halaman */
        const u = sideSign > 0 ? (lx + width / 2) / width : (width / 2 - lx) / width;
        /* Lengkungan alami kertas terbuka: naik dari tulang buku lalu melandai */
        const arch = Math.sin(u * Math.PI) * 0.068 - Math.pow(u, 2.2) * 0.022;
        pos.setZ(i, arch);
      }
      geo.computeVertexNormals();
      return geo;
    }

    /* ------------------------------------------------------------------------
     * Membangun Mesh Prosedural Buku Terbang Terbuka ~120 Derajat
     * ------------------------------------------------------------------------ */
    _buildProceduralBook() {
      const THREE = this.THREE;
      const root = this.bookVisualRoot;

      /* Miringkan buku ~26 derajat menghadap pemain agar halaman terbuka terlihat jelas */
      root.rotation.x = 0.44;

      const coverTex = this._createCoverTexture();
      const leftPageTex = this._createPageTexture('left');
      const rightPageTex = this._createPageTexture('right');

      const coverMat = new THREE.MeshPhongMaterial({
        map: coverTex,
        color: 0xffffff,
        specular: 0x3b2c1a,
        shininess: 28
      });
      const leatherMat = new THREE.MeshPhongMaterial({
        color: 0x3b2214,
        specular: 0x2a1a10,
        shininess: 22
      });
      const goldMat = new THREE.MeshPhongMaterial({
        color: 0xe8b949,
        emissive: 0x5c3c08,
        emissiveIntensity: 0.45,
        specular: 0xfff3c0,
        shininess: 85
      });
      const pageBlockMat = new THREE.MeshLambertMaterial({ color: 0xebd8b0 });
      const pageEdgeGoldMat = new THREE.MeshPhongMaterial({
        color: 0xdab054,
        emissive: 0x3a2404,
        shininess: 40
      });

      this._goldMat = goldMat;

      /* Punggung buku (spine) di tengah */
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.72), leatherMat);
      spine.position.set(0, -0.025, 0);
      root.add(spine);

      /* 5 rusuk emas hiasan pada punggung buku */
      for (let i = -2; i <= 2; i++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.018, 0.028), goldMat);
        rib.position.set(0, -0.048, i * 0.14);
        root.add(rib);
      }

      /* Sudut bukaan 120 derajat => masing-masing sisi miring 30 derajat (Math.PI / 6) */
      const halfOpenAngle = Math.PI / 6; // 30° naik dari bidang datar => total bukaan dalam 120°
      const coverW = 0.52;
      const coverD = 0.72;
      const coverH = 0.032;

      [-1, 1].forEach(side => {
        const wing = new THREE.Group();
        wing.position.set(side * 0.045, 0, 0);
        wing.rotation.z = side * halfOpenAngle;
        root.add(wing);

        /* Papan sampul tebal */
        const cover = new THREE.Mesh(new THREE.BoxGeometry(coverW, coverH, coverD), coverMat);
        cover.position.set(side * (coverW / 2), -coverH / 2, 0);
        wing.add(cover);
        this.clickableMeshes.push(cover);

        /* Ornamen sudut emas 3D (bingkai sudut ukiran Nusantara) */
        [-1, 1].forEach(zSign => {
          const outerX = side * (coverW - 0.042);
          const outerZ = zSign * (coverD / 2 - 0.042);
          const cornerA = new THREE.Mesh(new THREE.BoxGeometry(0.095, coverH + 0.012, 0.024), goldMat);
          cornerA.position.set(outerX, -coverH / 2, zSign * (coverD / 2 - 0.008));
          const cornerB = new THREE.Mesh(new THREE.BoxGeometry(0.024, coverH + 0.012, 0.095), goldMat);
          cornerB.position.set(side * (coverW - 0.008), -coverH / 2, outerZ);
          const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), goldMat);
          boss.position.set(outerX, -coverH - 0.004, outerZ);
          wing.add(cornerA, cornerB, boss);
        });

        /* Tumpukan blok kertas perkamen */
        const stackW = coverW - 0.05;
        const stackD = coverD - 0.065;
        const stackH = 0.056;
        const pageBlock = new THREE.Mesh(
          new THREE.BoxGeometry(stackW, stackH, stackD),
          [pageEdgeGoldMat, pageEdgeGoldMat, pageBlockMat, pageBlockMat, pageEdgeGoldMat, pageEdgeGoldMat]
        );
        pageBlock.position.set(side * (stackW / 2 + 0.01), stackH / 2, 0);
        wing.add(pageBlock);
        this.clickableMeshes.push(pageBlock);

        /* Lembaran atas melengkung alami dengan tekstur perkamen */
        const curvedGeo = this._createCurvedPageGeometry(stackW, stackD, side);
        const pageMat = new THREE.MeshPhongMaterial({
          map: side < 0 ? leftPageTex : rightPageTex,
          emissive: 0x3a260a,
          emissiveIntensity: 0.22,
          shininess: 8,
          side: THREE.DoubleSide
        });
        const topPage = new THREE.Mesh(curvedGeo, pageMat);
        topPage.rotation.x = -Math.PI / 2;
        topPage.position.set(side * (stackW / 2 + 0.01), stackH + 0.006, 0);
        wing.add(topPage);
        this.clickableMeshes.push(topPage);
      });

      /* 2 Lembaran halaman dinamis yang sesekali berbalik/berkibar lembut tertiup angin ajaib */
      const leafW = 0.45;
      const leafD = 0.63;
      const leafMat = new THREE.MeshPhongMaterial({
        map: rightPageTex,
        color: 0xfff5de,
        emissive: 0x452d0a,
        emissiveIntensity: 0.2,
        side: THREE.DoubleSide,
        shininess: 6
      });

      for (let i = 0; i < 2; i++) {
        const pivot = new THREE.Group();
        pivot.position.set(0, 0.072 + i * 0.006, 0);
        const leafGeo = this._createCurvedPageGeometry(leafW, leafD, 1);
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.rotation.x = -Math.PI / 2;
        leaf.position.set(leafW / 2 + 0.02, 0, 0);
        pivot.add(leaf);
        root.add(pivot);
        this.flutterLeaves.push({
          pivot,
          leaf,
          phaseOffset: i * 3.1,
          cycleDuration: i === 0 ? 5.8 : 8.4
        });
      }

      /* Inti pendar lembut di atas tengah halaman terbuka */
      const coreGlowTex = this._createRadialGlowTexture('rgba(255,235,165,0.9)', 'rgba(232,185,73,0.35)', 'rgba(232,185,73,0)');
      this.coreGlowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: coreGlowTex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      this.coreGlowSprite.position.set(0, 0.22, 0);
      this.coreGlowSprite.scale.set(0.95, 0.72, 1);
      root.add(this.coreGlowSprite);
    }

    /* ------------------------------------------------------------------------
     * Pencahayaan Hangat (PointLight) dari Bagian Dalam Buku
     * ------------------------------------------------------------------------ */
    _buildLighting() {
      const THREE = this.THREE;
      this.bookLight = new THREE.PointLight(0xffcf6a, 1.15, 7.8, 1.6);
      this.bookLight.position.set(0, this.hoverHeight + 0.22, 0);
      this.group.add(this.bookLight);
    }

    /* ------------------------------------------------------------------------
     * Lingkaran Trigger Emas Bercahaya di Lantai Kayu
     * ------------------------------------------------------------------------ */
    _buildFloorMagicCircle() {
      const THREE = this.THREE;

      const makeRingTex = (outer) => {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext('2d');
        const cx = 256, cy = 256;

        if (outer) {
          /* Pendar lembut dasar lingkaran */
          const halo = ctx.createRadialGradient(cx, cy, 80, cx, cy, 248);
          halo.addColorStop(0, 'rgba(232, 185, 73, 0.28)');
          halo.addColorStop(0.72, 'rgba(232, 185, 73, 0.14)');
          halo.addColorStop(0.88, 'rgba(255, 224, 128, 0.42)');
          halo.addColorStop(1, 'rgba(232, 185, 73, 0)');
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, 512, 512);

          /* Cincin utama ganda */
          ctx.strokeStyle = '#ffdf7e';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(cx, cy, 220, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(232, 185, 73, 0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 194, 0, Math.PI * 2);
          ctx.stroke();

          /* Ornamen segitiga pucuk rebung Nusantara melingkar */
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(a);
            ctx.fillStyle = i % 2 === 0 ? '#ffe592' : '#E8B949';
            ctx.beginPath();
            ctx.moveTo(0, -216);
            ctx.lineTo(8, -197);
            ctx.lineTo(-8, -197);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        } else {
          /* Cincin dalam berputar berlawanan arah dengan bintang 8 penjuru */
          ctx.strokeStyle = 'rgba(255, 232, 150, 0.9)';
          ctx.lineWidth = 5;
          ctx.setLineDash([22, 14]);
          ctx.beginPath();
          ctx.arc(cx, cy, 152, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = 'rgba(232, 185, 73, 0.72)';
          ctx.lineWidth = 3;
          for (let k = 0; k < 2; k++) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate((k * Math.PI) / 4);
            ctx.strokeRect(-96, -96, 192, 192);
            ctx.restore();
          }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.anisotropy = 4;
        return tex;
      };

      this.outerRingMat = new THREE.MeshBasicMaterial({
        map: makeRingTex(true),
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      this.outerRing = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.35), this.outerRingMat);
      this.outerRing.rotation.x = -Math.PI / 2;
      this.outerRing.position.y = 0.032;
      this.group.add(this.outerRing);

      this.innerRingMat = new THREE.MeshBasicMaterial({
        map: makeRingTex(false),
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      this.innerRing = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), this.innerRingMat);
      this.innerRing.rotation.x = -Math.PI / 2;
      this.innerRing.position.y = 0.038;
      this.group.add(this.innerRing);
    }

    /* ------------------------------------------------------------------------
     * Partikel Kunang-Kunang / Debu Emas Naik Perlahan dari Tengah Buku
     * ------------------------------------------------------------------------ */
    _createRadialGlowTexture(c0, c1, c2) {
      const THREE = this.THREE;
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, c0);
      g.addColorStop(0.45, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    }

    _buildGoldParticles() {
      const THREE = this.THREE;
      const count = 38;
      const positions = new Float32Array(count * 3);
      this._particleMeta = [];

      for (let i = 0; i < count; i++) {
        const meta = {
          angle: Math.random() * Math.PI * 2,
          radius: 0.08 + Math.random() * 0.44,
          life: Math.random(),
          speed: 0.18 + Math.random() * 0.22,
          swirl: (Math.random() < 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.7),
          maxHeight: 0.95 + Math.random() * 0.75
        };
        this._particleMeta.push(meta);
        positions[i * 3] = Math.cos(meta.angle) * meta.radius;
        positions[i * 3 + 1] = this.hoverHeight + meta.life * meta.maxHeight;
        positions[i * 3 + 2] = Math.sin(meta.angle) * meta.radius;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const dotTex = this._createRadialGlowTexture(
        'rgba(255,250,210,1)',
        'rgba(232,185,73,0.75)',
        'rgba(232,185,73,0)'
      );
      this.particleMat = new THREE.PointsMaterial({
        map: dotTex,
        size: 0.14,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      this.particles = new THREE.Points(geo, this.particleMat);
      this.group.add(this.particles);
    }

    /* ------------------------------------------------------------------------
     * Gembok 3D & Segel Rantai Cahaya Saat Koleksi Lantai 1 Belum Selesai
     * ------------------------------------------------------------------------ */
    _buildLockSeal() {
      const THREE = this.THREE;
      this.lockGroup = new THREE.Group();
      this.lockGroup.name = 'heritage-book-lock';
      this.lockGroup.position.set(0, this.hoverHeight + 0.14, 0.28);

      const lockGoldMat = new THREE.MeshPhongMaterial({
        color: 0xe8b949,
        emissive: 0x5c3608,
        emissiveIntensity: 0.45,
        specular: 0xfff1ba,
        shininess: 85
      });
      const lockSteelMat = new THREE.MeshPhongMaterial({
        color: 0xd6dfe4,
        emissive: 0x22292f,
        specular: 0xffffff,
        shininess: 95
      });
      const darkHoleMat = new THREE.MeshBasicMaterial({ color: 0x261408 });

      /* Badan gembok */
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.21, 0.085), lockGoldMat);
      body.position.set(0, -0.05, 0);
      this.lockGroup.add(body);
      this.clickableMeshes.push(body);

      /* Pelat depan sedikit menonjol */
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.17, 0.095), lockGoldMat);
      trim.position.set(0, -0.05, 0);
      this.lockGroup.add(trim);

      /* Lubang kunci di tengah gembok */
      const keyTop = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), darkHoleMat);
      keyTop.rotation.x = Math.PI / 2;
      keyTop.position.set(0, -0.028, 0.044);
      const keySlot = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.052, 0.02), darkHoleMat);
      keySlot.position.set(0, -0.068, 0.044);
      this.lockGroup.add(keyTop, keySlot);

      /* Gagang / Shackle U gembok */
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.022, 10, 20, Math.PI), lockSteelMat);
      shackle.position.set(0, 0.055, 0);
      this.lockGroup.add(shackle);

      /* Cincin segel pelindung melingkari buku */
      this.sealRingMat = new THREE.MeshBasicMaterial({
        color: 0xd99b38,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide
      });
      this.sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.014, 8, 40), this.sealRingMat);
      this.sealRing.rotation.x = Math.PI / 2.2;
      this.sealRing.position.set(0, -0.1, -0.28);
      this.lockGroup.add(this.sealRing);

      this.lockGroup.visible = this.locked;
      this.group.add(this.lockGroup);
    }

    /* ------------------------------------------------------------------------
     * Teks Billboard Melayang: "HERITAGE CHALLENGE" / Status Terkunci
     * ------------------------------------------------------------------------ */
    _drawBillboardCanvas() {
      const c = this._titleCanvas;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 1024, 256);

      /* Latar pendar belakang teks */
      const bg = ctx.createRadialGradient(512, 128, 24, 512, 128, 440);
      if (this.locked) {
        bg.addColorStop(0, 'rgba(54, 29, 14, 0.86)');
        bg.addColorStop(0.62, 'rgba(38, 20, 10, 0.5)');
        bg.addColorStop(1, 'rgba(38, 20, 10, 0)');
      } else {
        bg.addColorStop(0, 'rgba(30, 63, 50, 0.78)');
        bg.addColorStop(0.62, 'rgba(30, 63, 50, 0.42)');
        bg.addColorStop(1, 'rgba(30, 63, 50, 0)');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 256);

      /* Garis ornamen emas tipis atas & bawah */
      const lineGrad = ctx.createLinearGradient(160, 0, 864, 0);
      lineGrad.addColorStop(0, 'rgba(232, 185, 73, 0)');
      lineGrad.addColorStop(0.5, this.locked ? 'rgba(232, 185, 73, 0.78)' : 'rgba(248, 217, 118, 0.95)');
      lineGrad.addColorStop(1, 'rgba(232, 185, 73, 0)');
      ctx.fillStyle = lineGrad;
      ctx.fillRect(160, 44, 704, 4);
      ctx.fillRect(210, 204, 604, 3);

      /* Judul utama emas bercahaya */
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 62px Georgia, "Times New Roman", serif';
      ctx.shadowColor = this.locked ? 'rgba(232, 140, 50, 0.75)' : 'rgba(232, 185, 73, 0.95)';
      ctx.shadowBlur = 22;
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.92)';
      const headText = this.locked ? `🔒 ${this.titleText}` : this.titleText;
      ctx.strokeText(headText, 512, 112);

      const textGrad = ctx.createLinearGradient(0, 74, 0, 152);
      textGrad.addColorStop(0, this.locked ? '#ffe5b0' : '#fff4c4');
      textGrad.addColorStop(0.5, this.locked ? '#e3a642' : '#E8B949');
      textGrad.addColorStop(1, '#b87619');
      ctx.fillStyle = textGrad;
      ctx.fillText(headText, 512, 112);

      /* Subjudul status */
      ctx.shadowBlur = 10;
      ctx.font = '700 28px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = this.locked ? '#ffd98a' : '#F5E6C8';
      const subText = this.locked
        ? `Terkunci • Koleksi ${this.floorLabel}: ${this.lockProgress.done}/${this.lockProgress.total}`
        : this.subtitleText;
      ctx.fillText(subText, 512, 174);

      if (this.titleSpriteMat && this.titleSpriteMat.map) {
        this.titleSpriteMat.map.needsUpdate = true;
      }
    }

    _buildTitleBillboard() {
      const THREE = this.THREE;
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 256;
      this._titleCanvas = c;

      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      this.titleSpriteMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.95,
        depthWrite: false
      });
      this.titleSprite = new THREE.Sprite(this.titleSpriteMat);
      this.titleSprite.position.set(0, this.hoverHeight + 0.98, 0);
      this.titleSprite.scale.set(2.35, 0.59, 1);
      this.group.add(this.titleSprite);
      this._drawBillboardCanvas();
    }

    setLockState(locked, doneCount = 0, totalCount = 22) {
      const nextLocked = !!locked;
      const changed =
        this.locked !== nextLocked ||
        this.lockProgress.done !== doneCount ||
        this.lockProgress.total !== totalCount;
      this.locked = nextLocked;
      this.lockProgress = { done: doneCount, total: totalCount };
      if (this.lockGroup) this.lockGroup.visible = nextLocked;
      if (changed && this._titleCanvas) this._drawBillboardCanvas();
    }

    /* ------------------------------------------------------------------------
     * Dukungan Ganti Model Eksternal (.glb) Tanpa Merusak Animasi & Trigger
     * ------------------------------------------------------------------------ */
    loadCustomModel(url, scale = 1) {
      const THREE = this.THREE;
      if (!url || typeof THREE.GLTFLoader !== 'function') return;
      const loader = new THREE.GLTFLoader();
      loader.load(
        url,
        (gltf) => {
          while (this.bookVisualRoot.children.length) {
            this.bookVisualRoot.remove(this.bookVisualRoot.children[0]);
          }
          this.flutterLeaves = [];
          this.clickableMeshes = [];
          const model = gltf.scene;
          model.scale.setScalar(scale);
          model.traverse((node) => {
            if (node.isMesh) this.clickableMeshes.push(node);
          });
          this.bookVisualRoot.add(model);
        },
        undefined,
        () => {
          /* Tetap gunakan mesh buku prosedural jika file .glb gagal dimuat */
        }
      );
    }

    /* ------------------------------------------------------------------------
     * Pasang ke Scene / Group Interior Museum
     * ------------------------------------------------------------------------ */
    addTo(parent) {
      if (parent && parent.add) parent.add(this.group);
      return this;
    }

    /* ------------------------------------------------------------------------
     * Update Setiap Frame: Animasi Melayang, Halaman, Partikel, & Proximity
     * ------------------------------------------------------------------------ */
    update(elapsedTime, dt, playerPos, isActiveZone = true) {
      const safeDt = Math.min(dt || 0.016, 0.05);

      /* 1. Deteksi jarak pemain terhadap lingkaran di bawah buku */
      let nearNow = false;
      if (isActiveZone && playerPos) {
        const dx = playerPos.x - this.position.x;
        const dz = playerPos.z - this.position.z;
        const dy = Math.abs(playerPos.y - this.position.y);
        this.distance = Math.hypot(dx, dz);
        nearNow = this.distance <= this.proximityRadius && dy < 2.2;
      } else {
        this.distance = Infinity;
      }
      this.isNear = nearNow;

      /* Transisi halus state proximity (0 -> 1 saat mendekat) */
      const targetBlend = nearNow ? 1 : 0;
      this.proximityBlend += (targetBlend - this.proximityBlend) * Math.min(1, safeDt * 4.5);

      /* 2. Animasi melayang naik-turun (sine wave) + naik sedikit lebih tinggi saat dekat */
      const bob = Math.sin(elapsedTime * 1.9) * 0.105;
      const lift = this.proximityBlend * 0.22;
      const currentY = this.hoverHeight + bob + lift;
      this.bookPivot.position.y = currentY;

      /* Kemiringan dinamis halus & sedikit mengarah ke pemain saat berada dekat */
      let targetYaw = this.rotationY + Math.sin(elapsedTime * 0.65) * 0.1;
      if (nearNow && playerPos) {
        const toPlayer = Math.atan2(playerPos.x - this.position.x, playerPos.z - this.position.z);
        const diff = ((toPlayer - this.rotationY + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        targetYaw = this.rotationY + diff * 0.35;
      }
      this.bookPivot.rotation.y += (targetYaw - this.bookPivot.rotation.y) * Math.min(1, safeDt * 3.5);
      this.bookPivot.rotation.z = Math.sin(elapsedTime * 1.25) * 0.055;
      this.bookPivot.rotation.x = Math.cos(elapsedTime * 1.1) * 0.04;

      /* 3. Animasi lembaran halaman berkibar/berbalik lembut (hanya jika tidak terkunci) */
      for (let i = 0; i < this.flutterLeaves.length; i++) {
        const item = this.flutterLeaves[i];
        if (this.locked) {
          item.pivot.rotation.z = 0.42 + i * 0.04;
          continue;
        }
        const cycle = (elapsedTime + item.phaseOffset) % item.cycleDuration;
        let flipAngle = 0.45 + Math.sin(elapsedTime * 2.6 + i) * 0.06;
        if (cycle < 1.65) {
          /* Gerakan membalik halaman halus dari kanan ke kiri */
          const p = cycle / 1.65;
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          flipAngle = 0.45 + ease * (Math.PI - 0.9);
        } else if (cycle < 2.2) {
          /* Kembali pelan tersembunyi ke sisi kanan */
          const p = (cycle - 1.65) / 0.55;
          flipAngle = Math.PI - 0.45 - p * (Math.PI - 0.9);
        }
        item.pivot.rotation.z = flipAngle;
      }

      /* 3b. Animasi gembok 3D saat terkunci */
      if (this.lockGroup && this.locked) {
        this.lockGroup.position.y = currentY + 0.14 + Math.sin(elapsedTime * 2.6) * 0.035;
        this.lockGroup.rotation.y = Math.sin(elapsedTime * 1.1) * 0.22;
        if (this.sealRing) {
          this.sealRing.rotation.z = elapsedTime * 0.55;
          this.sealRingMat.opacity = 0.34 + this.proximityBlend * 0.28 + Math.sin(elapsedTime * 3) * 0.08;
        }
      }

      /* 4. Pencahayaan hangat (meredup saat terkunci, menguat saat dekat & terbuka) */
      const pulse = Math.sin(elapsedTime * 3.2) * 0.12;
      const lockDim = this.locked ? 0.58 : 1;
      this.bookLight.position.y = currentY + 0.2;
      this.bookLight.intensity = (1.1 + pulse + this.proximityBlend * 0.95) * lockDim;

      if (this._goldMat) {
        this._goldMat.emissiveIntensity = (0.42 + this.proximityBlend * 0.55 + Math.sin(elapsedTime * 2.5) * 0.08) * lockDim;
      }
      if (this.coreGlowSprite) {
        const glowScale = 0.92 + this.proximityBlend * 0.35 + Math.sin(elapsedTime * 2.8) * 0.06;
        this.coreGlowSprite.scale.set(glowScale, glowScale * 0.74, 1);
        this.coreGlowSprite.material.opacity = (0.48 + this.proximityBlend * 0.36) * lockDim;
      }

      /* 5. Lingkaran trigger emas di lantai berputar perlahan */
      const ringSpeed = (this.locked ? 0.12 : 0.24) + this.proximityBlend * 0.42;
      this.outerRing.rotation.z = elapsedTime * ringSpeed;
      this.innerRing.rotation.z = -elapsedTime * (ringSpeed * 1.45);
      const ringScale = 1 + Math.sin(elapsedTime * 2.4) * 0.025 + this.proximityBlend * 0.07;
      this.outerRing.scale.setScalar(ringScale);
      this.outerRingMat.opacity = (0.72 + this.proximityBlend * 0.26 + Math.sin(elapsedTime * 2.6) * 0.06) * (this.locked ? 0.62 : 1);
      this.innerRingMat.opacity = (0.58 + this.proximityBlend * 0.34) * (this.locked ? 0.55 : 1);

      /* 6. Partikel debu emas / kunang-kunang naik perlahan */
      const posAttr = this.particles.geometry.attributes.position;
      const speedBoost = 1 + this.proximityBlend * 0.55;
      for (let i = 0; i < this._particleMeta.length; i++) {
        const m = this._particleMeta[i];
        m.life += safeDt * m.speed * speedBoost;
        if (m.life >= 1) {
          m.life -= 1;
          m.angle = Math.random() * Math.PI * 2;
          m.radius = 0.06 + Math.random() * 0.42;
        }
        const a = m.angle + m.life * m.swirl * 2.2;
        const r = m.radius * (0.65 + m.life * 0.75);
        posAttr.setXYZ(
          i,
          Math.cos(a) * r,
          currentY + 0.08 + m.life * m.maxHeight,
          Math.sin(a) * r
        );
      }
      posAttr.needsUpdate = true;
      this.particleMat.opacity = (0.74 + this.proximityBlend * 0.24) * (this.locked ? 0.45 : 1);
      this.particleMat.size = 0.13 + this.proximityBlend * 0.045;

      /* 7. Judul billboard melayang halus di atas buku */
      this.titleSprite.position.y = currentY + 0.96 + Math.sin(elapsedTime * 2.1 + 0.8) * 0.04;
      const titleScale = 1 + this.proximityBlend * 0.08;
      this.titleSprite.scale.set(2.35 * titleScale, 0.59 * titleScale, 1);

      return {
        isNear: this.isNear,
        locked: this.locked,
        distance: this.distance,
        promptText: this.locked
          ? `🔒 [E] Terkunci (${this.floorLabel}: ${this.lockProgress.done}/${this.lockProgress.total})`
          : this.promptLabel
      };
    }
  }

  global.FlyingBookProp = FlyingBookProp;
})(window);
