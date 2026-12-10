/* ============================================================================
 * HERITAGE CHALLENGE — State Machine & Interaktif UI Mini-Game Wawasan
 * ============================================================================
 * Menjalankan 3 babak beruntun berdasarkan data `window.heritageQuizData`:
 *   1. MATCH THE HERITAGE (Drag garis / klik pasangan budaya)
 *   2. THE ROYAL TIMELINE (Susun kronologi sejarah Kesultanan Matan)
 *   3. COMPLETE THE TRADITIONAL HOUSE (Lengkapi bagian rumah adat panggung)
 *   4. COMPLETED (Layar rekap skor & simpan progres ke localStorage)
 * ============================================================================ */

(() => {
  'use strict';

  /* ===== IKON SVG KUSTOM BERGAYA NUSANTARA ===== */
  const ICONS = {
    melayu_robe: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="10" fill="#fce8c4"/>
      <path d="M22 14 L32 20 L42 14 L52 24 L46 31 L43 28 L43 52 L21 52 L21 28 L18 31 L12 24 Z" fill="#b72622" stroke="#5a1814" stroke-width="2"/>
      <path d="M29 20 L35 20 L34 40 L30 40 Z" fill="#E8B949"/>
      <rect x="21" y="38" width="22" height="10" fill="#1E3F32" stroke="#E8B949" stroke-width="1.8"/>
      <circle cx="32" cy="25" r="1.7" fill="#fff3c2"/><circle cx="32" cy="30" r="1.7" fill="#fff3c2"/><circle cx="32" cy="35" r="1.7" fill="#fff3c2"/>
    </svg>`,
    batik_cloth: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="6" y="10" width="52" height="44" rx="7" fill="#4f2c17" stroke="#E8B949" stroke-width="2.5"/>
      <rect x="12" y="16" width="40" height="32" rx="3" fill="#7a4622" stroke="#f5d57d" stroke-width="1.5"/>
      <path d="M32 18 L44 32 L32 46 L20 32 Z" fill="#1E3F32" stroke="#E8B949" stroke-width="2"/>
      <circle cx="32" cy="32" r="5" fill="#E8B949"/>
      <circle cx="19" cy="22" r="2.2" fill="#f5d57d"/><circle cx="45" cy="22" r="2.2" fill="#f5d57d"/>
      <circle cx="19" cy="42" r="2.2" fill="#f5d57d"/><circle cx="45" cy="42" r="2.2" fill="#f5d57d"/>
    </svg>`,
    betang_house: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="10" fill="#f6e6c3"/>
      <polygon points="8,30 32,14 56,30" fill="#6b3a1c" stroke="#3a1c0b" stroke-width="2"/>
      <rect x="12" y="30" width="40" height="14" fill="#9a6434" stroke="#3a1c0b" stroke-width="2"/>
      <rect x="18" y="34" width="6" height="6" fill="#2c1709"/><rect x="29" y="34" width="6" height="6" fill="#2c1709"/><rect x="40" y="34" width="6" height="6" fill="#2c1709"/>
      <path d="M16 44 V55 M24 44 V55 M32 44 V55 M40 44 V55 M48 44 V55" stroke="#4d2914" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    crown: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M10 44 L14 22 L25 32 L32 16 L39 32 L50 22 L54 44 Z" fill="#E8B949" stroke="#7d5010" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="11" y="44" width="42" height="7" rx="3" fill="#c78e1e" stroke="#7d5010" stroke-width="2"/>
      <circle cx="32" cy="36" r="3.5" fill="#1E3F32"/><circle cx="21" cy="37" r="2.5" fill="#b72622"/><circle cx="43" cy="37" r="2.5" fill="#b72622"/>
    </svg>`,
    hornbill: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="#f4e2bc"/>
      <path d="M18 46 C18 32, 24 22, 34 22 C40 22, 43 27, 43 34 C43 42, 38 48, 30 50 Z" fill="#231c18"/>
      <path d="M35 23 C45 20, 54 22, 56 26 C49 27, 44 29, 39 31 Z" fill="#d94e24" stroke="#6c220c" stroke-width="1.5"/>
      <path d="M35 21 C41 17, 47 17, 49 21 L39 23 Z" fill="#E8B949"/>
      <circle cx="34" cy="27" r="2.2" fill="#fff"/>
      <path d="M22 44 L29 38 L27 50 Z" fill="#f8f2e4"/>
    </svg>`,
    heritage_hall: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon points="10,28 32,12 54,28" fill="#7c4420" stroke="#3c1e0c" stroke-width="2"/>
      <polygon points="18,24 32,14 46,24" fill="#E8B949" opacity="0.65"/>
      <rect x="15" y="28" width="34" height="20" fill="#a86d39" stroke="#3c1e0c" stroke-width="2"/>
      <rect x="27" y="35" width="10" height="13" fill="#1E3F32" stroke="#E8B949" stroke-width="1.5"/>
      <rect x="11" y="48" width="42" height="5" rx="2" fill="#4f2c17"/>
    </svg>`,
    roof: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <polygon points="4,24 18,8 32,24" fill="#8b4720" stroke="#3d1e0c" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="10,20 18,11 26,20" fill="#E8B949" opacity="0.7"/>
      <line x1="2" y1="25" x2="34" y2="25" stroke="#3d1e0c" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    stairs: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M8 29 L22 7 M15 29 L29 7" stroke="#5b3218" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M10 25 H18 M13 20 H21 M16 15 H24 M19 10 H27" stroke="#c88a34" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    pillar: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="8" y="6" width="20" height="4" rx="1.5" fill="#E8B949" stroke="#4b2912" stroke-width="1.5"/>
      <rect x="13" y="10" width="10" height="17" fill="#7a4522" stroke="#4b2912" stroke-width="1.5"/>
      <rect x="8" y="27" width="20" height="4" rx="1.5" fill="#E8B949" stroke="#4b2912" stroke-width="1.5"/>
    </svg>`,
    forest: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="10" fill="#dff0df"/>
      <polygon points="20,42 32,12 44,42" fill="#1E3F32" stroke="#10251d" stroke-width="2"/>
      <polygon points="10,46 21,22 32,46" fill="#2f6b47" stroke="#10251d" stroke-width="2"/>
      <polygon points="32,46 43,22 54,46" fill="#2f6b47" stroke="#10251d" stroke-width="2"/>
      <rect x="29" y="42" width="6" height="12" fill="#6b3e1f"/>
      <rect x="18" y="46" width="5" height="8" fill="#6b3e1f"/>
      <rect x="41" y="46" width="5" height="8" fill="#6b3e1f"/>
    </svg>`,
    orangutan: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="#e8f2dc"/>
      <circle cx="32" cy="34" r="17" fill="#a84a20" stroke="#4f200b" stroke-width="2"/>
      <ellipse cx="32" cy="36" rx="11" ry="10" fill="#d88652"/>
      <circle cx="27" cy="32" r="2.2" fill="#241309"/><circle cx="37" cy="32" r="2.2" fill="#241309"/>
      <path d="M27 40 Q32 43 37 40" stroke="#4f200b" stroke-width="2" stroke-linecap="round"/>
      <circle cx="16" cy="32" r="4" fill="#a84a20" stroke="#4f200b" stroke-width="1.8"/>
      <circle cx="48" cy="32" r="4" fill="#a84a20" stroke="#4f200b" stroke-width="1.8"/>
    </svg>`,
    tengkuyung: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="10" fill="#f7ebd2"/>
      <path d="M12 40 H52" stroke="#6c3c1b" stroke-width="4" stroke-linecap="round"/>
      <path d="M20 44 C18 32, 26 24, 33 28 C38 31, 37 39, 31 41 C27 42, 24 38, 26 35" fill="#d4a35a" stroke="#533114" stroke-width="2" stroke-linecap="round"/>
      <path d="M38 44 C37 35, 43 28, 49 32 C53 34, 52 40, 47 42" fill="#c78d42" stroke="#533114" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="18" r="5" fill="#E8B949" stroke="#533114" stroke-width="1.8"/>
    </svg>`,
    trophy_badge: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="27" r="16" fill="#E8B949" stroke="#7d4f11" stroke-width="2.5"/>
      <path d="M25 40 L21 55 L32 49 L43 55 L39 40" fill="#1E3F32" stroke="#10271e" stroke-width="2" stroke-linejoin="round"/>
      <path d="M32 18 L34.6 23.6 L40.8 24.4 L36.2 28.7 L37.4 34.8 L32 31.8 L26.6 34.8 L27.8 28.7 L23.2 24.4 L29.4 23.6 Z" fill="#fff7d4"/>
    </svg>`,
    sacred_herb: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="10" fill="#f3e2c4"/>
      <path d="M18 38 H46 L42 50 H22 Z" fill="#7c4723" stroke="#3b1d0b" stroke-width="2"/>
      <path d="M32 38 V16 M32 28 C23 26, 20 20, 22 14 C28 16, 31 21, 32 28 Z M32 25 C41 23, 44 17, 42 11 C36 13, 33 18, 32 25 Z" fill="#2e7d53" stroke="#16422b" stroke-width="2"/>
      <circle cx="20" cy="24" r="2.2" fill="#E8B949"/><circle cx="44" cy="21" r="2.2" fill="#E8B949"/>
    </svg>`,
    shingle_roof: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <polygon points="3,24 10,11 26,11 33,24" fill="#6f371b" stroke="#36180a" stroke-width="2" stroke-linejoin="round"/>
      <line x1="6" y1="19" x2="30" y2="19" stroke="#E8B949" stroke-width="1.6"/>
      <line x1="9" y1="14" x2="27" y2="14" stroke="#E8B949" stroke-width="1.4"/>
    </svg>`,
    veranda: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="4" y="13" width="28" height="14" rx="2" fill="#9a6434" stroke="#3c1d0c" stroke-width="2"/>
      <line x1="4" y1="22" x2="32" y2="22" stroke="#E8B949" stroke-width="2"/>
      <line x1="10" y1="14" x2="10" y2="27" stroke="#3c1d0c" stroke-width="2"/>
      <line x1="18" y1="14" x2="18" y2="27" stroke="#3c1d0c" stroke-width="2"/>
      <line x1="26" y1="14" x2="26" y2="27" stroke="#3c1d0c" stroke-width="2"/>
    </svg>`,
    stilt_pillar: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <line x1="5" y1="11" x2="31" y2="11" stroke="#3c1d0c" stroke-width="3"/>
      <rect x="8" y="11" width="5" height="19" fill="#6b3c1d" stroke="#361b0b" stroke-width="1.4"/>
      <rect x="16" y="11" width="5" height="19" fill="#6b3c1d" stroke="#361b0b" stroke-width="1.4"/>
      <rect x="24" y="11" width="5" height="19" fill="#6b3c1d" stroke="#361b0b" stroke-width="1.4"/>
    </svg>`,
    trophy: `<svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M26 20 H70 V38 C70 53, 60 63, 48 63 C36 63, 26 53, 26 38 Z" fill="url(#hcGoldGrad)" stroke="#7a4c0c" stroke-width="3.5"/>
      <path d="M26 26 H15 C15 41, 21 48, 28 48" stroke="#c78d1d" stroke-width="5" stroke-linecap="round"/>
      <path d="M70 26 H81 C81 41, 75 48, 68 48" stroke="#c78d1d" stroke-width="5" stroke-linecap="round"/>
      <rect x="43" y="62" width="10" height="14" fill="#d39a24" stroke="#7a4c0c" stroke-width="3"/>
      <rect x="28" y="75" width="40" height="10" rx="4" fill="#b47912" stroke="#623c08" stroke-width="3"/>
      <path d="M48 30 L51 37 L59 38 L53 43 L55 51 L48 47 L41 51 L43 43 L37 38 L45 37 Z" fill="#fff7d4"/>
      <defs>
        <linearGradient id="hcGoldGrad" x1="26" y1="20" x2="70" y2="63" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff2b0"/><stop offset="45%" stop-color="#E8B949"/><stop offset="100%" stop-color="#b57713"/>
        </linearGradient>
      </defs>
    </svg>`
  };

  /* ===== ILUSTRASI SVG RUMAH ADAT PANGGUNG KETAPANG (BABAK 3) ===== */
  const HOUSE_ILLUSTRATION_SVG = `
    <svg class="hc-house-svg" viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Ilustrasi Rumah Adat Panggung Ketapang">
      <defs>
        <linearGradient id="hcRoofGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6c361a"/>
          <stop offset="55%" stop-color="#8b4a26"/>
          <stop offset="100%" stop-color="#4e2612"/>
        </linearGradient>
        <linearGradient id="hcWallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b07542"/>
          <stop offset="100%" stop-color="#7c4c24"/>
        </linearGradient>
      </defs>
      <!-- Bayangan tanah lembut -->
      <ellipse cx="325" cy="360" rx="255" ry="20" fill="rgba(78,48,18,0.22)"/>

      <!-- Tiang / Pilar Panggung Kayu Ulin -->
      <g stroke="#361b0b" stroke-width="3">
        <rect x="160" y="256" width="18" height="96" fill="#6b3c1d"/>
        <rect x="234" y="258" width="18" height="96" fill="#6b3c1d"/>
        <rect x="306" y="258" width="18" height="96" fill="#6b3c1d"/>
        <rect x="378" y="258" width="18" height="96" fill="#6b3c1d"/>
        <rect x="448" y="258" width="18" height="96" fill="#6b3c1d"/>
        <rect x="514" y="256" width="18" height="96" fill="#6b3c1d"/>
        <!-- Palang pengikat antar pilar -->
        <rect x="155" y="274" width="382" height="10" fill="#522c14"/>
        <rect x="155" y="322" width="382" height="8" fill="#522c14"/>
      </g>

      <!-- Badan Rumah Panggung -->
      <rect x="148" y="164" width="398" height="96" rx="3" fill="url(#hcWallGrad)" stroke="#3b1d0c" stroke-width="3.5"/>
      <!-- Garis papan vertikal kayu -->
      <g stroke="rgba(54,27,11,0.34)" stroke-width="2">
        <line x1="184" y1="166" x2="184" y2="258"/><line x1="220" y1="166" x2="220" y2="258"/>
        <line x1="256" y1="166" x2="256" y2="258"/><line x1="292" y1="166" x2="292" y2="258"/>
        <line x1="328" y1="166" x2="328" y2="258"/><line x1="364" y1="166" x2="364" y2="258"/>
        <line x1="400" y1="166" x2="400" y2="258"/><line x1="436" y1="166" x2="436" y2="258"/>
        <line x1="472" y1="166" x2="472" y2="258"/><line x1="508" y1="166" x2="508" y2="258"/>
      </g>
      <!-- Pagar serambi depan & jendela -->
      <rect x="144" y="246" width="406" height="16" rx="2" fill="#582e15" stroke="#311709" stroke-width="2.5"/>
      <rect x="164" y="218" width="126" height="28" fill="#8b552a" stroke="#3b1d0c" stroke-width="2.5"/>
      <rect x="308" y="188" width="48" height="58" rx="2" fill="#3a2010" stroke="#E8B949" stroke-width="2.5"/>
      <rect x="382" y="190" width="42" height="36" rx="2" fill="#2c3e35" stroke="#E8B949" stroke-width="2.5"/>
      <rect x="448" y="190" width="42" height="36" rx="2" fill="#2c3e35" stroke="#E8B949" stroke-width="2.5"/>
      <!-- Pita ukiran emas di bawah atap -->
      <rect x="148" y="164" width="398" height="12" fill="#1E3F32"/>
      <line x1="148" y1="176" x2="546" y2="176" stroke="#E8B949" stroke-width="3"/>

      <!-- Atap Limas Bertingkat Nusantara -->
      <polygon points="104,168 238,76 456,76 586,168" fill="url(#hcRoofGrad)" stroke="#35190a" stroke-width="4" stroke-linejoin="round"/>
      <!-- Tekstur genteng sirap -->
      <g stroke="rgba(45,19,7,0.38)" stroke-width="2">
        <line x1="146" y1="142" x2="546" y2="142"/>
        <line x1="184" y1="116" x2="508" y2="116"/>
        <line x1="216" y1="94" x2="476" y2="94"/>
      </g>
      <!-- Rabung emas & tunjuk langit -->
      <rect x="234" y="68" width="226" height="10" rx="4" fill="#E8B949" stroke="#5b340e" stroke-width="2.5"/>
      <path d="M236 70 L222 50 L242 66 Z M458 70 L472 50 L452 66 Z" fill="#E8B949" stroke="#5b340e" stroke-width="2"/>

      <!-- Tangga Kayu Depan -->
      <g stroke="#35190a" stroke-width="3" stroke-linejoin="round">
        <polygon points="178,248 228,248 162,356 106,356" fill="#9a6131"/>
        <!-- Anak tangga -->
        <line x1="169" y1="264" x2="218" y2="264" stroke="#48230e" stroke-width="4"/>
        <line x1="158" y1="282" x2="207" y2="282" stroke="#48230e" stroke-width="4"/>
        <line x1="146" y1="300" x2="195" y2="300" stroke="#48230e" stroke-width="4"/>
        <line x1="134" y1="318" x2="183" y2="318" stroke="#48230e" stroke-width="4"/>
        <line x1="122" y1="336" x2="171" y2="336" stroke="#48230e" stroke-width="4"/>
        <!-- Pegangan tangga -->
        <path d="M174 222 L104 330 M228 222 L162 330" stroke="#633519" stroke-width="6" stroke-linecap="round"/>
        <line x1="106" y1="330" x2="106" y2="356" stroke="#48230e" stroke-width="5"/>
        <line x1="162" y1="330" x2="162" y2="356" stroke="#48230e" stroke-width="5"/>
      </g>
    </svg>
  `;

  /* ===== ILUSTRASI SVG RUMAH PANJANG (BETANG) DAYAK (BABAK 3 LANTAI 2) ===== */
  const LONGHOUSE_ILLUSTRATION_SVG = `
    <svg class="hc-house-svg" viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Ilustrasi Rumah Panjang Masyarakat Dayak">
      <defs>
        <linearGradient id="hcLongRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5e2d17"/>
          <stop offset="100%" stop-color="#3b1b0c"/>
        </linearGradient>
        <linearGradient id="hcLongBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a86d39"/>
          <stop offset="100%" stop-color="#764721"/>
        </linearGradient>
      </defs>
      <ellipse cx="320" cy="364" rx="280" ry="18" fill="rgba(78,48,18,0.22)"/>

      <!-- Deretan Tiang Panggung Tinggi Rumah Panjang -->
      <g stroke="#2d1508" stroke-width="3">
        <rect x="86" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="150" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="216" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="282" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="348" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="414" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="480" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="542" y="256" width="16" height="104" fill="#63371b"/>
        <rect x="80" y="286" width="484" height="9" fill="#4c2812"/>
        <rect x="80" y="330" width="484" height="8" fill="#4c2812"/>
      </g>

      <!-- Badan Rumah Panjang Memanjang -->
      <rect x="74" y="156" width="494" height="102" rx="3" fill="url(#hcLongBody)" stroke="#35190a" stroke-width="3.5"/>
      <!-- Serambi Bersama & Pagar Kayu di Bagian Kiri-Tengah -->
      <rect x="80" y="182" width="236" height="74" fill="#8b5528" stroke="#35190a" stroke-width="2.5"/>
      <rect x="80" y="226" width="236" height="30" fill="#5e3318" stroke="#35190a" stroke-width="2.5"/>
      <g stroke="#2f1709" stroke-width="2.5">
        <line x1="110" y1="226" x2="110" y2="256"/><line x1="142" y1="226" x2="142" y2="256"/>
        <line x1="174" y1="226" x2="174" y2="256"/><line x1="206" y1="226" x2="206" y2="256"/>
        <line x1="238" y1="226" x2="238" y2="256"/><line x1="270" y1="226" x2="270" y2="256"/>
        <line x1="302" y1="226" x2="302" y2="256"/>
      </g>
      <!-- Pintu Bilik Keluarga & Ornamen Dayak -->
      <rect x="342" y="184" width="38" height="72" fill="#3a2010" stroke="#E8B949" stroke-width="2.5"/>
      <rect x="404" y="184" width="38" height="72" fill="#3a2010" stroke="#E8B949" stroke-width="2.5"/>
      <rect x="466" y="184" width="38" height="72" fill="#3a2010" stroke="#E8B949" stroke-width="2.5"/>
      <rect x="520" y="192" width="30" height="32" fill="#273e34" stroke="#E8B949" stroke-width="2"/>
      <!-- Pita motif Dayak merah-emas di atas dinding -->
      <rect x="74" y="156" width="494" height="14" fill="#231812"/>
      <line x1="74" y1="163" x2="568" y2="163" stroke="#E8B949" stroke-width="2.5" stroke-dasharray="10 8"/>

      <!-- Atap Sirap Memanjang -->
      <polygon points="48,162 126,64 516,64 594,162" fill="url(#hcLongRoof)" stroke="#2b1307" stroke-width="4" stroke-linejoin="round"/>
      <g stroke="rgba(232,185,73,0.22)" stroke-width="2">
        <line x1="74" y1="136" x2="568" y2="136"/>
        <line x1="94" y1="112" x2="548" y2="112"/>
        <line x1="112" y1="88" x2="530" y2="88"/>
      </g>
      <!-- Rabung & Ukiran Burung Enggang di Ujung Atap -->
      <rect x="122" y="57" width="398" height="10" rx="4" fill="#E8B949" stroke="#4f2c0d" stroke-width="2.5"/>
      <path d="M124 60 L106 38 L134 56 Z M518 60 L536 38 L508 56 Z" fill="#E8B949" stroke="#4f2c0d" stroke-width="2"/>

      <!-- Tangga Batang Kayu (Hejak) Khas Betang -->
      <g stroke="#321809" stroke-width="3">
        <polygon points="184,254 214,254 176,360 144,360" fill="#8f5a2c"/>
        <line x1="176" y1="276" x2="206" y2="276" stroke="#42200c" stroke-width="4"/>
        <line x1="168" y1="298" x2="198" y2="298" stroke="#42200c" stroke-width="4"/>
        <line x1="160" y1="320" x2="190" y2="320" stroke="#42200c" stroke-width="4"/>
        <line x1="152" y1="342" x2="182" y2="342" stroke="#42200c" stroke-width="4"/>
      </g>
    </svg>
  `;

  /* ===== WEB AUDIO RINGAN UNTUK FEEDBACK SUARA ===== */
  let audioCtx = null;
  let soundEnabled = true;

  function playTone(notes, type = 'triangle', gainPeak = 0.14) {
    if (!soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      notes.forEach(([freq, offset, dur]) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + offset);
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.exponentialRampToValueAtTime(gainPeak, now + offset + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.02);
      });
    } catch (_) { /* Abaikan jika browser memblokir audio */ }
  }

  const sfxCorrect = () => playTone([[523.25, 0, 0.14], [659.25, 0.08, 0.18], [783.99, 0.16, 0.28]], 'triangle', 0.15);
  const sfxWrong = () => playTone([[210, 0, 0.14], [165, 0.1, 0.2]], 'sawtooth', 0.08);
  const sfxVictory = () => playTone([
    [523.25, 0, 0.14],
    [659.25, 0.11, 0.14],
    [783.99, 0.22, 0.16],
    [1046.5, 0.34, 0.42]
  ], 'triangle', 0.16);

  /* ===== UTILITAS ACAK DETERMINISTIK-AMAN (FISHER-YATES) ===== */
  function shuffleCopy(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function shuffleNonIdentity(list, keyFn) {
    if (list.length <= 1) return list.slice();
    let arr = shuffleCopy(list);
    let tries = 0;
    while (tries < 8 && arr.every((item, idx) => keyFn(item) === keyFn(list[idx]))) {
      arr = shuffleCopy(list);
      tries++;
    }
    return arr;
  }

  /* ===== BANGUN MODAL DIALOG ===== */
  const dialog = document.createElement('dialog');
  dialog.id = 'heritage-game';
  dialog.setAttribute('aria-labelledby', 'hc-ribbon-title');
  dialog.innerHTML = `
    <div class="hc-shell">
      <button class="hc-close" id="hc-close" type="button" aria-label="Tutup Heritage Challenge">✕</button>
      <div class="hc-ribbon-wrap">
        <div class="hc-ribbon">
          <h2 id="hc-ribbon-title">MATCH THE HERITAGE</h2>
        </div>
      </div>

      <div class="hc-parchment">
        <div class="hc-topbar">
          <div class="hc-steps" id="hc-steps" aria-label="Progres babak">
            <span class="hc-step-pill active" data-step="1">1. Budaya</span>
            <span class="hc-step-pill" data-step="2">2. Sejarah Matan</span>
            <span class="hc-step-pill" data-step="3">3. Rumah Adat</span>
          </div>
          <div class="hc-hud-right">
            <div class="hc-score-chip">★ Skor <b id="hc-live-score">0</b>/100</div>
            <button class="hc-sound-btn" id="hc-sound" type="button" aria-pressed="true" title="Suara efek">🔊</button>
          </div>
        </div>

        <p class="hc-instruction" id="hc-instruction"></p>
        <p class="hc-subhint" id="hc-subhint"></p>

        <div class="hc-stage" id="hc-stage"></div>

        <div class="hc-fact-bar" id="hc-fact-bar" role="status" aria-live="polite">
          <span>📜</span>
          <span id="hc-fact-text">Gunakan pengetahuan dari koleksi Lantai 1 Museum Virtual Ketapang untuk menuntaskan tantangan ini!</span>
        </div>
      </div>
    </div>

    <div class="hc-toast" id="hc-toast" aria-live="polite">
      <div class="hc-toast-banner">✓ <span id="hc-toast-title">Correct!</span></div>
      <div class="hc-toast-pts" id="hc-toast-pts">+10 Poin</div>
    </div>
  `;
  document.body.appendChild(dialog);

  const q = sel => dialog.querySelector(sel);
  const elTitle = q('#hc-ribbon-title');
  const elInstruction = q('#hc-instruction');
  const elSubhint = q('#hc-subhint');
  const elStage = q('#hc-stage');
  const elFactBar = q('#hc-fact-bar');
  const elFactText = q('#hc-fact-text');
  const elLiveScore = q('#hc-live-score');
  const elToast = q('#hc-toast');
  const elToastTitle = q('#hc-toast-title');
  const elToastPts = q('#hc-toast-pts');

  /* ===== STATE MACHINE GAME ===== */
  const STATES = {
    ROUND_1: 'ROUND_1',
    ROUND_2: 'ROUND_2',
    ROUND_3: 'ROUND_3',
    COMPLETED: 'COMPLETED'
  };

  let state = STATES.ROUND_1;
  let toastTimer = null;
  let transitionTimer = null;
  let activeDragCleanup = null;
  let activeDataset = null;
  let onCloseCallback = null;
  let scores = { matchHeritage: 0, royalTimeline: 0, traditionalHouse: 0 };

  function data() {
    return activeDataset || window.heritageQuizData;
  }

  function updateStepLabels() {
    const isFloor2 = data()?.meta?.floor === 2;
    const labels = isFloor2
      ? ['1. Warisan Lt.2', '2. Jejak Sejarah', '3. Rumah Panjang']
      : ['1. Budaya', '2. Sejarah Matan', '3. Rumah Adat'];
    q('#hc-steps').querySelectorAll('.hc-step-pill').forEach((pill, i) => {
      if (labels[i]) pill.textContent = labels[i];
    });
  }

  function totalScore() {
    return scores.matchHeritage + scores.royalTimeline + scores.traditionalHouse;
  }

  function updateScoreUI() {
    elLiveScore.textContent = String(totalScore());
  }

  function updateStepPills(activeNum) {
    q('#hc-steps').querySelectorAll('.hc-step-pill').forEach(pill => {
      const n = Number(pill.dataset.step);
      pill.classList.toggle('active', n === activeNum);
      pill.classList.toggle('done', n < activeNum || activeNum === 4);
    });
  }

  function setFact(label, text) {
    elFactText.innerHTML = label ? `<strong>${label}:</strong> ${text}` : text;
  }

  /* ===== ANIMASI FEEDBACK: "Correct! +10 Poin" + PARTIKEL KILAU EMAS ===== */
  function spawnGoldSparkles(cx, cy, count = 14) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'hc-sparkle';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 42 + Math.random() * 78;
      sp.style.left = `${cx}px`;
      sp.style.top = `${cy}px`;
      sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      sp.style.setProperty('--dy', `${Math.sin(angle) * dist - 14}px`);
      dialog.appendChild(sp);
      setTimeout(() => sp.remove(), 760);
    }
  }

  function showCorrectToast(pointsText = '+10 Poin', titleText = 'Correct!', originEl = null) {
    clearTimeout(toastTimer);
    elToastTitle.textContent = titleText;
    elToastPts.textContent = pointsText;
    elToast.classList.add('show');

    const rect = originEl ? originEl.getBoundingClientRect() : null;
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    spawnGoldSparkles(cx, cy, 16);
    sfxCorrect();

    toastTimer = setTimeout(() => {
      elToast.classList.remove('show');
    }, 980);
  }

  function triggerWrongShake(el) {
    sfxWrong();
    if (!el) return;
    el.classList.remove('wrong');
    void el.offsetWidth;
    el.classList.add('wrong');
    setTimeout(() => el.classList.remove('wrong'), 460);
  }

  function clearActiveDrag() {
    if (activeDragCleanup) {
      activeDragCleanup();
      activeDragCleanup = null;
    }
  }

  /* ==========================================================================
   * BABAK 1: MATCH THE HERITAGE (Drag garis / Klik pasangan)
   * ========================================================================== */
  function renderRound1() {
    clearActiveDrag();
    clearTimeout(transitionTimer);
    state = STATES.ROUND_1;

    const cfg = data().matchHeritage;
    const ptsEach = data().meta.pointsPerCorrect;
    const leftItems = cfg.pairs.slice();
    const rightItems = shuffleNonIdentity(cfg.pairs, p => p.id);

    elTitle.textContent = cfg.title;
    elInstruction.textContent = cfg.instruction;
    elSubhint.textContent = 'Seret garis dari kartu kiri ke kartu kanan, atau klik kartu kiri lalu klik pasangannya.';
    elFactBar.style.display = 'flex';
    setFact(
      data().meta.floor === 2 ? 'Petunjuk Lantai 2' : 'Petunjuk Lantai 1',
      cfg.defaultHint || 'Ingat kembali etalase Busana Adat di Lobi, Batik Pelangi di ruang Kerajinan, dan Rumah Betang Dayak!'
    );
    updateStepPills(1);

    elStage.innerHTML = `
      <div class="hc-match-board" id="hc-match-board">
        <svg class="hc-match-svg" id="hc-match-svg"></svg>
        <div class="hc-match-col" id="hc-left-col">
          ${leftItems.map(p => `
            <button type="button" class="hc-match-card left" data-id="${p.id}">
              <span class="hc-card-icon">${ICONS[p.leftIcon] || ICONS.heritage_hall}</span>
              <span class="hc-card-label">${p.leftLabel}</span>
              <span class="hc-grip" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
              <span class="hc-check-badge" aria-hidden="true">✓</span>
            </button>
          `).join('')}
        </div>
        <div aria-hidden="true"></div>
        <div class="hc-match-col" id="hc-right-col">
          ${rightItems.map(p => `
            <button type="button" class="hc-match-card right" data-id="${p.id}">
              <span class="hc-card-icon">${ICONS[p.rightIcon] || ICONS.crown}</span>
              <span class="hc-card-label">${p.rightLabel}</span>
              <span class="hc-check-badge" aria-hidden="true">✓</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const board = q('#hc-match-board');
    const svg = q('#hc-match-svg');
    const leftCards = [...board.querySelectorAll('.hc-match-card.left')];
    const rightCards = [...board.querySelectorAll('.hc-match-card.right')];

    let selectedLeftId = null;
    let wrongCount = 0;
    const matchedIds = new Set();

    function cardAnchor(card, isLeft) {
      const b = board.getBoundingClientRect();
      const r = card.getBoundingClientRect();
      return {
        x: (isLeft ? r.right : r.left) - b.left,
        y: r.top + r.height / 2 - b.top
      };
    }

    function bezierPath(x1, y1, x2, y2) {
      const dx = Math.max(36, Math.abs(x2 - x1) * 0.45);
      return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    }

    function redrawLines(liveLine = null) {
      const parts = [
        `<defs>
          <filter id="hcGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>`
      ];

      matchedIds.forEach(id => {
        const lc = leftCards.find(c => c.dataset.id === id);
        const rc = rightCards.find(c => c.dataset.id === id);
        if (!lc || !rc) return;
        const a = cardAnchor(lc, true);
        const b = cardAnchor(rc, false);
        const d = bezierPath(a.x, a.y, b.x, b.y);
        parts.push(`<path d="${d}" stroke="#2c8a4b" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.88"/>`);
        parts.push(`<path d="${d}" stroke="#FFE49B" stroke-width="2" fill="none" stroke-linecap="round"/>`);
        parts.push(`<circle cx="${a.x}" cy="${a.y}" r="5" fill="#E8B949" stroke="#1E3F32" stroke-width="2"/>`);
        parts.push(`<circle cx="${b.x}" cy="${b.y}" r="5" fill="#E8B949" stroke="#1E3F32" stroke-width="2"/>`);
      });

      if (liveLine) {
        const d = bezierPath(liveLine.x1, liveLine.y1, liveLine.x2, liveLine.y2);
        parts.push(`<path d="${d}" stroke="#E8B949" stroke-width="5" fill="none" stroke-linecap="round" filter="url(#hcGlow)"/>`);
        parts.push(`<path d="${d}" stroke="#fff8dc" stroke-width="2" fill="none" stroke-linecap="round"/>`);
        parts.push(`<circle cx="${liveLine.x2}" cy="${liveLine.y2}" r="6" fill="#FFE49B" stroke="#5b3413" stroke-width="2"/>`);
      }

      svg.innerHTML = parts.join('');
    }

    function clearSelection() {
      selectedLeftId = null;
      leftCards.forEach(c => c.classList.remove('selected'));
    }

    function attemptMatch(leftId, rightId) {
      if (!leftId || !rightId || matchedIds.has(leftId) || matchedIds.has(rightId)) return;
      const lc = leftCards.find(c => c.dataset.id === leftId);
      const rc = rightCards.find(c => c.dataset.id === rightId);

      if (leftId === rightId) {
        matchedIds.add(leftId);
        lc.classList.remove('selected');
        lc.classList.add('matched');
        rc.classList.add('matched');
        selectedLeftId = null;

        scores.matchHeritage += ptsEach;
        updateScoreUI();
        redrawLines();

        const pair = cfg.pairs.find(p => p.id === leftId);
        if (pair) setFact(pair.leftLabel, pair.fact);
        showCorrectToast(`+${ptsEach} Poin`, 'Correct!', rc);

        if (matchedIds.size === cfg.pairs.length) {
          const bonus = Math.max(0, cfg.perfectBonus - wrongCount * cfg.wrongPenalty);
          scores.matchHeritage = Math.min(cfg.maxPoints, scores.matchHeritage + bonus);
          updateScoreUI();
          transitionTimer = setTimeout(() => {
            if (state === STATES.ROUND_1 && dialog.open) renderRound2();
          }, 1250);
        }
      } else {
        wrongCount++;
        triggerWrongShake(lc);
        triggerWrongShake(rc);
        setFact('Coba lagi', 'Pasangan belum tepat. Perhatikan identitas budaya Melayu, Dayak, dan khas Ketapang.');
        clearSelection();
      }
    }

    /* Pointer drag-to-connect + click-to-match pada kartu kiri */
    leftCards.forEach(lc => {
      lc.addEventListener('pointerdown', ev => {
        const id = lc.dataset.id;
        if (matchedIds.has(id)) return;
        ev.preventDefault();

        const startX = ev.clientX;
        const startY = ev.clientY;
        const anchor = cardAnchor(lc, true);
        let dragged = false;
        let hoveredRight = null;

        clearSelection();
        selectedLeftId = id;
        lc.classList.add('selected');

        const onMove = mv => {
          if (Math.hypot(mv.clientX - startX, mv.clientY - startY) > 7) dragged = true;
          if (!dragged) return;
          const b = board.getBoundingClientRect();
          redrawLines({ x1: anchor.x, y1: anchor.y, x2: mv.clientX - b.left, y2: mv.clientY - b.top });

          const hit = document.elementFromPoint(mv.clientX, mv.clientY)?.closest('.hc-match-card.right');
          if (hoveredRight && hoveredRight !== hit) hoveredRight.classList.remove('drop-hover');
          hoveredRight = hit && !matchedIds.has(hit.dataset.id) ? hit : null;
          if (hoveredRight) hoveredRight.classList.add('drop-hover');
        };

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onUp, true);
          window.removeEventListener('pointercancel', onUp, true);
          if (hoveredRight) hoveredRight.classList.remove('drop-hover');
          redrawLines();
          activeDragCleanup = null;
        };

        const onUp = up => {
          const targetRight = hoveredRight || document.elementFromPoint(up.clientX, up.clientY)?.closest('.hc-match-card.right');
          cleanup();
          if (dragged && targetRight && !matchedIds.has(targetRight.dataset.id)) {
            attemptMatch(id, targetRight.dataset.id);
          }
        };

        activeDragCleanup = cleanup;
        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onUp, true);
        window.addEventListener('pointercancel', onUp, true);
      });

      /* Dukungan keyboard Enter/Space */
      lc.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          const id = lc.dataset.id;
          if (matchedIds.has(id)) return;
          clearSelection();
          selectedLeftId = id;
          lc.classList.add('selected');
        }
      });
    });

    rightCards.forEach(rc => {
      rc.addEventListener('click', () => {
        const id = rc.dataset.id;
        if (matchedIds.has(id)) return;
        if (!selectedLeftId) {
          setFact('Pilih kartu kiri dulu', 'Klik atau seret salah satu unsur budaya di kolom kiri untuk mencocokkan.');
          triggerWrongShake(rc);
          return;
        }
        attemptMatch(selectedLeftId, id);
      });
    });

    const onResize = () => { if (state === STATES.ROUND_1 && dialog.open) redrawLines(); };
    window.addEventListener('resize', onResize);
    requestAnimationFrame(() => redrawLines());
  }

  /* ==========================================================================
   * BABAK 2: THE ROYAL TIMELINE (Menyusun Urutan Sejarah Kesultanan Matan)
   * ========================================================================== */
  function renderRound2() {
    clearActiveDrag();
    clearTimeout(transitionTimer);
    state = STATES.ROUND_2;

    const cfg = data().royalTimeline;
    const ptsEach = data().meta.pointsPerCorrect;
    const shuffledEvents = shuffleNonIdentity(cfg.events, e => e.order);

    elTitle.textContent = cfg.title;
    elInstruction.textContent = cfg.instruction;
    elSubhint.textContent = 'Seret atau klik kartu peristiwa ke slot urutan 1 → 2 → 3 di kanan, lalu tekan "Cek Jawaban".';
    elFactBar.style.display = 'flex';
    setFact(
      data().meta.floor === 2 ? 'Petunjuk Sejarah Lantai 2' : 'Petunjuk Ruang Kerajaan Matan',
      cfg.defaultHint || 'Ingat perjalanan dari Kerajaan Tanjungpura → masa Sultan Muhammad Zainuddin → Keraton Muliakerta!'
    );
    updateStepPills(2);

    const slotValues = [null, null, null];
    const lockedSlots = [false, false, false];
    let selectedEventId = null;
    let wrongChecks = 0;

    elStage.innerHTML = `
      <div class="hc-timeline-grid" id="hc-tl-grid">
        <div class="hc-timeline-section">
          <div class="hc-section-lbl">Kartu Peristiwa (Seret atau Ketuk)</div>
          <div class="hc-timeline-col" id="hc-tl-source"></div>
        </div>
        <div class="hc-timeline-arrows" aria-hidden="true">
          <span>➜</span><span>➜</span><span>➜</span>
        </div>
        <div class="hc-timeline-section">
          <div class="hc-section-lbl">Urutan Kronologis (1 → 2 → 3)</div>
          <div class="hc-timeline-col" id="hc-tl-slots"></div>
        </div>
      </div>
      <div class="hc-actions-row">
        <button type="button" class="hc-btn secondary" id="hc-tl-reset">↺ Ulang Urutan</button>
        <button type="button" class="hc-btn" id="hc-tl-check" disabled>✓ Cek Jawaban</button>
      </div>
    `;

    const sourceCol = q('#hc-tl-source');
    const slotsCol = q('#hc-tl-slots');
    const btnCheck = q('#hc-tl-check');
    const btnReset = q('#hc-tl-reset');

    function placeEventInSlot(eventId, slotIndex) {
      if (lockedSlots[slotIndex]) return;
      const existingInTarget = slotValues[slotIndex];
      const prevIdx = slotValues.indexOf(eventId);
      if (prevIdx >= 0 && !lockedSlots[prevIdx]) {
        /* Tukar posisi jika slot target sudah terisi kartu lain */
        slotValues[prevIdx] = existingInTarget && existingInTarget !== eventId ? existingInTarget : null;
      }
      slotValues[slotIndex] = eventId;
      selectedEventId = null;
      renderBoard();
    }

    function startTimelineDrag(ev, eventId, fromSlotIdx = -1) {
      ev.preventDefault();
      const evObj = cfg.events.find(e => e.id === eventId);
      const startX = ev.clientX;
      const startY = ev.clientY;
      let dragged = false;
      let ghost = null;
      let hoveredSlot = null;

      const onMove = mv => {
        if (!dragged && Math.hypot(mv.clientX - startX, mv.clientY - startY) > 7) {
          dragged = true;
          ghost = document.createElement('div');
          ghost.className = 'hc-drag-ghost';
          ghost.textContent = evObj ? evObj.title : eventId;
          dialog.appendChild(ghost);
        }
        if (!dragged || !ghost) return;
        ghost.style.left = `${mv.clientX}px`;
        ghost.style.top = `${mv.clientY}px`;
        const hit = document.elementFromPoint(mv.clientX, mv.clientY)?.closest('.hc-tl-slot');
        if (hoveredSlot && hoveredSlot !== hit) hoveredSlot.classList.remove('drop-hover');
        hoveredSlot = hit && !lockedSlots[Number(hit.dataset.slot)] ? hit : null;
        if (hoveredSlot) hoveredSlot.classList.add('drop-hover');
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        window.removeEventListener('pointercancel', onUp, true);
        if (ghost) ghost.remove();
        if (hoveredSlot) hoveredSlot.classList.remove('drop-hover');
        activeDragCleanup = null;
      };

      const onUp = up => {
        const dropSlot = hoveredSlot || document.elementFromPoint(up.clientX, up.clientY)?.closest('.hc-tl-slot');
        cleanup();
        if (dragged) {
          if (dropSlot && !lockedSlots[Number(dropSlot.dataset.slot)]) {
            placeEventInSlot(eventId, Number(dropSlot.dataset.slot));
          } else if (fromSlotIdx >= 0 && !lockedSlots[fromSlotIdx]) {
            /* Seret keluar slot untuk melepas kembali ke daftar kiri */
            slotValues[fromSlotIdx] = null;
            renderBoard();
          }
          return;
        }

        /* Aksi ketuk/klik biasa (tanpa drag) */
        if (fromSlotIdx >= 0) {
          if (selectedEventId) {
            placeEventInSlot(selectedEventId, fromSlotIdx);
          } else if (!lockedSlots[fromSlotIdx]) {
            slotValues[fromSlotIdx] = null;
            renderBoard();
          }
          return;
        }

        const firstEmpty = slotValues.findIndex((v, i) => !v && !lockedSlots[i]);
        if (selectedEventId === eventId) {
          selectedEventId = null;
          renderBoard();
        } else if (firstEmpty >= 0) {
          placeEventInSlot(eventId, firstEmpty);
        } else {
          selectedEventId = eventId;
          renderBoard();
        }
      };

      activeDragCleanup = cleanup;
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onUp, true);
      window.addEventListener('pointercancel', onUp, true);
    }

    function renderBoard() {
      sourceCol.innerHTML = shuffledEvents.map(evItem => {
        const isPlaced = slotValues.includes(evItem.id);
        const isSelected = selectedEventId === evItem.id;
        return `
          <button type="button" class="hc-tl-card${isPlaced ? ' placed' : ''}${isSelected ? ' selected' : ''}"
            data-event-id="${evItem.id}" ${isPlaced ? 'disabled' : ''}>
            <div class="hc-tl-text">
              <div class="hc-tl-title">${evItem.title}</div>
              <div class="hc-tl-clue">${evItem.clue}</div>
            </div>
            <span class="hc-grip" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          </button>
        `;
      }).join('');

      slotsCol.innerHTML = slotValues.map((evId, idx) => {
        const evObj = evId ? cfg.events.find(e => e.id === evId) : null;
        const locked = lockedSlots[idx];
        return `
          <button type="button" class="hc-tl-slot${evObj ? ' filled' : ''}${locked ? ' locked' : ''}" data-slot="${idx}">
            <span class="hc-slot-num">${idx + 1}</span>
            <div class="hc-slot-body">
              ${evObj
                ? `<div class="hc-tl-title">${evObj.title}</div><div class="hc-tl-clue">${evObj.clue}</div>`
                : `<div class="hc-slot-empty">Taruh peristiwa urutan ke-${idx + 1} di sini…</div>`}
            </div>
            ${evObj && !locked ? `<span class="hc-slot-remove" title="Ketuk untuk melepas">✕</span>` : ''}
            ${locked ? `<span class="hc-check-badge" style="display:grid">✓</span>` : ''}
          </button>
        `;
      }).join('');

      btnCheck.disabled = slotValues.some(v => !v) || lockedSlots.every(Boolean);

      /* Bind pointer drag + klik + keyboard pada kartu sumber */
      sourceCol.querySelectorAll('.hc-tl-card:not(.placed)').forEach(card => {
        card.addEventListener('pointerdown', ev => startTimelineDrag(ev, card.dataset.eventId, -1));
        card.addEventListener('keydown', ev => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            const eventId = card.dataset.eventId;
            const firstEmpty = slotValues.findIndex((v, i) => !v && !lockedSlots[i]);
            if (firstEmpty >= 0) placeEventInSlot(eventId, firstEmpty);
            else {
              selectedEventId = selectedEventId === eventId ? null : eventId;
              renderBoard();
            }
          }
        });
      });

      /* Bind pointer drag (untuk tukar/lepas) + klik pada slot target */
      slotsCol.querySelectorAll('.hc-tl-slot').forEach(slotEl => {
        const idx = Number(slotEl.dataset.slot);
        slotEl.addEventListener('pointerdown', ev => {
          if (lockedSlots[idx]) return;
          if (slotValues[idx] && !selectedEventId) {
            startTimelineDrag(ev, slotValues[idx], idx);
          }
        });
        slotEl.addEventListener('click', () => {
          if (lockedSlots[idx]) return;
          if (selectedEventId) {
            placeEventInSlot(selectedEventId, idx);
          }
        });
      });
    }

    btnReset.onclick = () => {
      for (let i = 0; i < 3; i++) {
        if (!lockedSlots[i]) slotValues[i] = null;
      }
      selectedEventId = null;
      renderBoard();
    };

    btnCheck.onclick = () => {
      let newlyCorrect = 0;
      let anyWrong = false;
      const slotEls = [...slotsCol.querySelectorAll('.hc-tl-slot')];

      slotValues.forEach((evId, idx) => {
        if (lockedSlots[idx]) return;
        const evObj = cfg.events.find(e => e.id === evId);
        if (evObj && evObj.order === idx + 1) {
          lockedSlots[idx] = true;
          newlyCorrect++;
        } else {
          anyWrong = true;
          triggerWrongShake(slotEls[idx]);
        }
      });

      if (anyWrong) {
        wrongChecks++;
        setFact('Urutan belum tepat', 'Peristiwa yang benar sudah dikunci hijau. Lepas & tukar kartu pada slot yang bergetar merah, lalu cek lagi!');
      }

      if (newlyCorrect > 0) {
        const earned = newlyCorrect * ptsEach;
        const netRound = Math.max(
          lockedSlots.every(Boolean) ? cfg.minPoints : 0,
          (lockedSlots.filter(Boolean).length * ptsEach) - wrongChecks * cfg.wrongPenalty
        );
        scores.royalTimeline = Math.min(cfg.maxPoints, netRound);
        updateScoreUI();
        showCorrectToast(`+${earned} Poin`, 'Correct!', btnCheck);
      }

      renderBoard();

      if (lockedSlots.every(Boolean)) {
        const finalScore = Math.max(cfg.minPoints, cfg.maxPoints - wrongChecks * cfg.wrongPenalty);
        scores.royalTimeline = finalScore;
        updateScoreUI();
        setFact(
          data().meta.floor === 2 ? 'Jejak Sejarah Ketapang' : 'Kronologi Kesultanan Matan',
          cfg.finalFact || 'Tanjungpura → Masa Kejayaan Sultan Muhammad Zainuddin (1665–1724) → Keraton Muliakerta & Panembahan Gusti Muhammad Saunan (1922–1942).'
        );
        transitionTimer = setTimeout(() => {
          if (state === STATES.ROUND_2 && dialog.open) renderRound3();
        }, 1450);
      }
    };

    renderBoard();
  }

  /* ==========================================================================
   * BABAK 3: COMPLETE THE TRADITIONAL HOUSE (Melengkapi Bagian Rumah Adat)
   * ========================================================================== */
  function renderRound3() {
    clearActiveDrag();
    clearTimeout(transitionTimer);
    state = STATES.ROUND_3;

    const cfg = data().traditionalHouse;
    const ptsEach = data().meta.pointsPerCorrect;
    const solvedIds = new Set();
    let selectedPartId = null;
    let wrongDrops = 0;

    elTitle.textContent = cfg.title;
    elInstruction.textContent = cfg.instruction;
    elSubhint.textContent = 'Seret label komponen dari kanan ke kotak garis putus-putus pada rumah adat (atau klik label lalu klik targetnya).';
    elFactBar.style.display = 'flex';
    setFact(
      data().meta.floor === 2 ? 'Rumah Panjang Dayak (Lantai 2)' : 'Arsitektur Museum & Rumah Panggung',
      cfg.defaultHint || 'Gedung museum terinspirasi rumah panggung Melayu beratap limas bertingkat dengan pilar kokoh dan tangga kayu.'
    );
    updateStepPills(3);

    const houseSvg = cfg.illustration === 'longhouse' ? LONGHOUSE_ILLUSTRATION_SVG : HOUSE_ILLUSTRATION_SVG;

    elStage.innerHTML = `
      <div class="hc-house-layout">
        <div class="hc-house-canvas" id="hc-house-canvas">
          ${houseSvg}
          ${cfg.parts.map(p => `
            <button type="button" class="hc-hotspot" data-target-id="${p.id}"
              style="left:${p.hotspot.leftPct}%;top:${p.hotspot.topPct}%;width:${p.hotspot.widthPct}%;height:${p.hotspot.heightPct}%"
              aria-label="Target bagian rumah adat: ${p.hint}">
              <span class="hc-hotspot-tag">?</span>
            </button>
          `).join('')}
        </div>
        <div class="hc-parts-col" id="hc-parts-col">
          ${cfg.parts.map(p => `
            <button type="button" class="hc-part-card" data-part-id="${p.id}">
              <span class="hc-part-icon">${ICONS[p.icon] || ICONS.roof}</span>
              <span>${p.label}</span>
              <span class="hc-grip" style="margin-left:auto" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const partCards = [...elStage.querySelectorAll('.hc-part-card')];
    const hotspots = [...elStage.querySelectorAll('.hc-hotspot')];

    function clearPartSelection() {
      selectedPartId = null;
      partCards.forEach(c => c.classList.remove('selected'));
    }

    function attemptPlace(partId, targetId) {
      if (!partId || !targetId || solvedIds.has(partId) || solvedIds.has(targetId)) return;
      const partObj = cfg.parts.find(p => p.id === partId);
      const cardEl = partCards.find(c => c.dataset.partId === partId);
      const spotEl = hotspots.find(h => h.dataset.targetId === targetId);

      if (partId === targetId) {
        solvedIds.add(partId);
        cardEl.classList.remove('selected');
        cardEl.classList.add('used');
        cardEl.disabled = true;
        spotEl.classList.add('solved');
        spotEl.innerHTML = `<span class="hc-hotspot-tag">✓ ${partObj.label}</span>`;
        clearPartSelection();

        const raw = solvedIds.size * ptsEach;
        scores.traditionalHouse = Math.max(
          solvedIds.size === cfg.parts.length ? cfg.minPoints : 0,
          Math.min(cfg.maxPoints, raw - wrongDrops * cfg.wrongPenalty)
        );
        updateScoreUI();
        setFact(partObj.label, partObj.fact);
        showCorrectToast(`+${ptsEach} Poin`, 'Correct!', spotEl);

        if (solvedIds.size === cfg.parts.length) {
          scores.traditionalHouse = Math.max(cfg.minPoints, cfg.maxPoints - wrongDrops * cfg.wrongPenalty);
          updateScoreUI();
          transitionTimer = setTimeout(() => {
            if (state === STATES.ROUND_3 && dialog.open) renderCompleted();
          }, 1350);
        }
      } else {
        wrongDrops++;
        triggerWrongShake(spotEl);
        triggerWrongShake(cardEl);
        setFact('Belum tepat', 'Coba amati posisi setiap bagian pada ilustrasi rumah adat dan sesuaikan dengan label di kanan.');
      }
    }

    partCards.forEach(card => {
      card.addEventListener('pointerdown', ev => {
        const partId = card.dataset.partId;
        if (solvedIds.has(partId)) return;
        ev.preventDefault();

        const partObj = cfg.parts.find(p => p.id === partId);
        const startX = ev.clientX;
        const startY = ev.clientY;
        let dragged = false;
        let ghost = null;
        let hoveredSpot = null;

        clearPartSelection();
        selectedPartId = partId;
        card.classList.add('selected');

        const onMove = mv => {
          if (!dragged && Math.hypot(mv.clientX - startX, mv.clientY - startY) > 7) {
            dragged = true;
            ghost = document.createElement('div');
            ghost.className = 'hc-drag-ghost';
            ghost.textContent = partObj ? partObj.label : partId;
            dialog.appendChild(ghost);
          }
          if (!dragged || !ghost) return;
          ghost.style.left = `${mv.clientX}px`;
          ghost.style.top = `${mv.clientY}px`;
          const hit = document.elementFromPoint(mv.clientX, mv.clientY)?.closest('.hc-hotspot');
          if (hoveredSpot && hoveredSpot !== hit) hoveredSpot.classList.remove('drop-hover');
          hoveredSpot = hit && !solvedIds.has(hit.dataset.targetId) ? hit : null;
          if (hoveredSpot) hoveredSpot.classList.add('drop-hover');
        };

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onUp, true);
          window.removeEventListener('pointercancel', onUp, true);
          if (ghost) ghost.remove();
          if (hoveredSpot) hoveredSpot.classList.remove('drop-hover');
          activeDragCleanup = null;
        };

        const onUp = up => {
          const dropSpot = hoveredSpot || document.elementFromPoint(up.clientX, up.clientY)?.closest('.hc-hotspot');
          cleanup();
          if (dragged && dropSpot && !solvedIds.has(dropSpot.dataset.targetId)) {
            attemptPlace(partId, dropSpot.dataset.targetId);
          }
        };

        activeDragCleanup = cleanup;
        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onUp, true);
        window.addEventListener('pointercancel', onUp, true);
      });

      card.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          const partId = card.dataset.partId;
          if (solvedIds.has(partId)) return;
          clearPartSelection();
          selectedPartId = partId;
          card.classList.add('selected');
        }
      });
    });

    hotspots.forEach(spot => {
      spot.addEventListener('click', () => {
        const targetId = spot.dataset.targetId;
        if (solvedIds.has(targetId)) return;
        if (!selectedPartId) {
          setFact('Pilih komponen dulu', 'Klik atau seret salah satu label (Atap Limas, Tangga, Pilar) di sebelah kanan.');
          triggerWrongShake(spot);
          return;
        }
        attemptPlace(selectedPartId, targetId);
      });
    });
  }

  /* ==========================================================================
   * LAYAR AKHIR: HERITAGE CHALLENGE COMPLETED! (REKAP SKOR)
   * ========================================================================== */
  function saveProgress(finalScore) {
    const key = data().meta.storageKey;
    let prev = { bestScore: 0, completions: 0, lastScore: 0, breakdown: {} };
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      if (raw && typeof raw === 'object') prev = raw;
    } catch (_) {}

    const next = {
      bestScore: Math.max(prev.bestScore || 0, finalScore),
      lastScore: finalScore,
      completions: (prev.completions || 0) + 1,
      breakdown: { ...scores },
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch (_) {}

    window.dispatchEvent(new CustomEvent('heritage:progress', { detail: { floor: data().meta.floor || 1, storageKey: key, ...next } }));
    return next;
  }

  function renderCompleted() {
    clearActiveDrag();
    clearTimeout(transitionTimer);
    state = STATES.COMPLETED;

    const finalScore = totalScore();
    const saved = saveProgress(finalScore);
    const meta = data().meta;

    elTitle.textContent = meta.title;
    elInstruction.textContent = '';
    elSubhint.textContent = '';
    elFactBar.style.display = 'none';
    updateStepPills(4);
    updateScoreUI();
    sfxVictory();

    elStage.innerHTML = `
      <div class="hc-summary">
        <div class="hc-trophy-wrap">
          <div class="hc-trophy-glow" aria-hidden="true"></div>
          ${ICONS.trophy}
        </div>
        <h3 class="hc-completed-title">HERITAGE CHALLENGE COMPLETED!</h3>
        <div class="hc-big-score"><span id="hc-count-num">0</span> / ${meta.maxScore}</div>

        <div class="hc-breakdown">
          <div class="hc-break-row">
            <span>${meta.roundLabels.matchHeritage}</span>
            <b>${scores.matchHeritage} / ${data().matchHeritage.maxPoints}</b>
          </div>
          <div class="hc-break-row">
            <span>${meta.roundLabels.royalTimeline}</span>
            <b>${scores.royalTimeline} / ${data().royalTimeline.maxPoints}</b>
          </div>
          <div class="hc-break-row">
            <span>${meta.roundLabels.traditionalHouse}</span>
            <b>${scores.traditionalHouse} / ${data().traditionalHouse.maxPoints}</b>
          </div>
        </div>

        <div class="hc-saved-note">
          Progres tersimpan! Skor terbaikmu: <b>${saved.bestScore} / ${meta.maxScore}</b>
        </div>

        <div class="hc-actions-row">
          <button type="button" class="hc-btn secondary" id="hc-replay">↺ Main Lagi</button>
          <button type="button" class="hc-btn green-cta" id="hc-continue">Lanjut ke Museum →</button>
        </div>
      </div>
    `;

    /* Animasi count-up skor akhir */
    const countEl = q('#hc-count-num');
    const t0 = performance.now();
    const dur = 680;
    function stepCount(now) {
      if (state !== STATES.COMPLETED || !dialog.open) return;
      const p = Math.min(1, (now - t0) / dur);
      countEl.textContent = String(Math.round(finalScore * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(stepCount);
    }
    requestAnimationFrame(stepCount);

    spawnGoldSparkles(window.innerWidth / 2, window.innerHeight * 0.36, 22);

    q('#hc-replay').onclick = () => startFreshRun();
    q('#hc-continue').onclick = () => closeHeritageGame();
    q('#hc-continue').focus({ preventScroll: true });
  }

  /* ===== KONTROL MODAL & INTEGRASI KE SCENE MUSEUM ===== */
  function startFreshRun() {
    scores = { matchHeritage: 0, royalTimeline: 0, traditionalHouse: 0 };
    updateStepLabels();
    updateScoreUI();
    renderRound1();
  }

  function closeHeritageGame() {
    clearActiveDrag();
    clearTimeout(toastTimer);
    clearTimeout(transitionTimer);
    elToast.classList.remove('show');
    if (dialog.open) dialog.close();
  }

  q('#hc-close').onclick = closeHeritageGame;

  q('#hc-sound').onclick = () => {
    soundEnabled = !soundEnabled;
    q('#hc-sound').setAttribute('aria-pressed', String(soundEnabled));
    q('#hc-sound').textContent = soundEnabled ? '🔊' : '🔇';
  };

  /* Hentikan propagasi input agar tidak menggerakkan karakter / kamera di belakang modal */
  ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'click'].forEach(evtName => {
    dialog.addEventListener(evtName, e => e.stopPropagation());
  });

  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    closeHeritageGame();
  });

  dialog.addEventListener('close', () => {
    clearActiveDrag();
    clearTimeout(toastTimer);
    clearTimeout(transitionTimer);
    elToast.classList.remove('show');
    if (typeof onCloseCallback === 'function') {
      const cb = onCloseCallback;
      onCloseCallback = null;
      cb();
    }
  });

  /* API Global untuk dipanggil dari index.html */
  window.openHeritageChallenge = (options = {}) => {
    const dataset = options.quizData || window.heritageQuizData;
    if (dialog.open || !dataset) return;
    activeDataset = dataset;
    onCloseCallback = typeof options.onClose === 'function' ? options.onClose : null;
    dialog.showModal();
    startFreshRun();
  };

  window.getHeritageProgress = (storageKey) => {
    try {
      const key = storageKey || window.heritageQuizData?.meta?.storageKey || 'ketapang-heritage-progress';
      return JSON.parse(localStorage.getItem(key) || 'null');
    } catch (_) {
      return null;
    }
  };
})();
