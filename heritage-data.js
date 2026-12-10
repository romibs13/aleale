/* ============================================================================
 * HERITAGE CHALLENGE — Data Soal & Pengetahuan Lantai 1 Museum Virtual Ketapang
 * ============================================================================
 * Seluruh data soal dipisahkan dalam satu objek JSON (`window.heritageQuizData`)
 * agar mudah ditambah, diedit, atau diperluas tanpa mengubah logika game.
 *
 * Referensi materi: Koleksi Lantai 1 (Lobi Busana Adat, Legenda Ale-Ale,
 * Kerajaan Matan, Adat Istiadat, Kesenian, Kerajinan Batik Pelangi, & arsitektur).
 * ============================================================================ */

window.heritageQuizData = {
  meta: {
    title: 'HERITAGE CHALLENGE',
    subtitle: 'Bekesah Sejarah · Lantai 1 Museum Ketapang',
    storageKey: 'ketapang-heritage-progress',
    pointsPerCorrect: 10,
    maxScore: 100,
    roundLabels: {
      matchHeritage: 'Match the Heritage',
      royalTimeline: 'The Royal Timeline',
      traditionalHouse: 'Complete the Traditional House'
    }
  },

  /* --------------------------------------------------------------------------
   * BABAK 1: MATCH THE HERITAGE (Mencocokkan Budaya)
   * Maksimal 40 poin = (3 pasangan × 10 poin) + 10 poin bonus ketepatan.
   * -------------------------------------------------------------------------- */
  matchHeritage: {
    id: 'matchHeritage',
    title: 'MATCH THE HERITAGE',
    instruction: 'Pasangkan setiap unsur budaya dengan informasi yang tepat!',
    maxPoints: 40,
    perfectBonus: 10,
    wrongPenalty: 5,
    pairs: [
      {
        id: 'melayu',
        leftLabel: 'Pakaian Adat Melayu',
        leftIcon: 'melayu_robe',
        rightLabel: 'Identitas budaya Melayu',
        rightIcon: 'crown',
        fact: 'Di Lobi Lantai 1 dipajang Baju Teluk Belanga, Baju Kurung, kain songket, dan Tanjak Melayu sebagai simbol kehormatan budaya Melayu Ketapang.'
      },
      {
        id: 'batik',
        leftLabel: 'Batik Ketapang',
        leftIcon: 'batik_cloth',
        rightLabel: 'Warisan budaya Ketapang',
        rightIcon: 'heritage_hall',
        fact: 'Di ruang Kerajinan Lantai 1, Kain Pelangi khas Ketapang dibuat dengan teknik pewarnaan tradisional "melangi" yang berakar dari tradisi keraton Matan.'
      },
      {
        id: 'betang',
        leftLabel: 'Rumah Adat Betang',
        leftIcon: 'betang_house',
        rightLabel: 'Identitas budaya Dayak',
        rightIcon: 'hornbill',
        fact: 'Rumah Betang/Panjang berkonstruksi panggung kayu menjadi pusat kebersamaan, musyawarah, dan warisan adat masyarakat Dayak Kalimantan.'
      }
    ],
    /* Cadangan soal Lantai 1 tambahan (bisa ditukar ke `pairs` kapan saja) */
    extraLantai1Pool: [
      {
        id: 'syair',
        leftLabel: 'Syair Gulung',
        leftIcon: 'scroll',
        rightLabel: 'Sastra lisan Melayu Ketapang',
        rightIcon: 'crown',
        fact: 'Syair Gulung (dahulu disebut kengkarangan) di ruang Kesenian Lantai 1 dilantunkan dengan irama khas untuk menyampaikan petuah dan sejarah.'
      },
      {
        id: 'aleale',
        leftLabel: 'Kerang Ale-Ale',
        leftIcon: 'shell',
        rightLabel: 'Ikon pesisir & kuliner Ketapang',
        rightIcon: 'heritage_hall',
        fact: 'Dalam ruang Legenda Ale-Ale Lantai 1, kerang ale-ale dikisahkan lahir dari buah pohon Ketapang raksasa dan menjadi penggerak ekonomi nelayan Delta Pawan.'
      },
      {
        id: 'jurongk',
        leftLabel: 'Ritual Naik Jurongk',
        leftIcon: 'granary',
        rightLabel: 'Tradisi syukur panen Dayak',
        rightIcon: 'hornbill',
        fact: 'Di ruang Adat Istiadat Lantai 1, Jurongk berarti lumbung padi simbol kemakmuran dan gotong royong masyarakat Dayak Ketapang.'
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * BABAK 2: THE ROYAL TIMELINE (Menyusun Urutan Sejarah Kesultanan Matan)
   * Sumber: Ruang Kerajaan Matan Lantai 1 (MATAN_STORIES).
   * Maksimal 30 poin = 3 slot kronologis × 10 poin (dikurangi penalti salah cek).
   * -------------------------------------------------------------------------- */
  royalTimeline: {
    id: 'royalTimeline',
    title: 'THE ROYAL TIMELINE',
    instruction: 'Susun peristiwa sejarah Kesultanan Matan sesuai urutan yang benar!',
    maxPoints: 30,
    wrongPenalty: 5,
    minPoints: 10,
    events: [
      {
        id: 'berdiri',
        order: 1,
        title: 'Berdirinya Kesultanan Matan',
        clue: 'Berakar dari Kerajaan Tanjungpura (Negeri Baru → Sukadana → Sungai Matan)',
        fact: 'Kesultanan Matan tumbuh dari perjalanan panjang Kerajaan Tanjungpura yang pusat pemerintahannya berpindah melalui Negeri Baru, Sukadana, hingga tepian Sungai Matan.'
      },
      {
        id: 'kejayaan',
        order: 2,
        title: 'Masa Kejayaan Kerajaan',
        clue: 'Era Sultan Muhammad Zainuddin & jaringan aliansi Nusantara',
        fact: 'Pada masa Sultan Muhammad Zainuddin (1665–1724), Sungai Pawan menjadi nadi perdagangan dan hubungan politik Nusantara terjalin erat bersama Opu Daeng Menambon.'
      },
      {
        id: 'akhir',
        order: 3,
        title: 'Akhir Kesultanan Matan',
        clue: 'Keraton Muliakerta & masa Panembahan Gusti Muhammad Saunan',
        fact: 'Keraton Matan di Desa Muliakerta (dibangun ~1924) menjadi saksi periode akhir pemerintahan Panembahan Gusti Muhammad Saunan (1922–1942) dan kini menjadi museum sejarah.'
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * BABAK 3: COMPLETE THE TRADITIONAL HOUSE (Melengkapi Bagian Rumah Adat)
   * Sumber: Arsitektur gedung museum Lantai 1 & rumah panggung tradisional.
   * Maksimal 30 poin = 3 komponen × 10 poin (dikurangi penalti salah tempel).
   * -------------------------------------------------------------------------- */
  traditionalHouse: {
    id: 'traditionalHouse',
    title: 'COMPLETE THE TRADITIONAL HOUSE',
    instruction: 'Lengkapi bagian rumah adat dengan komponen yang tepat!',
    maxPoints: 30,
    wrongPenalty: 5,
    minPoints: 10,
    parts: [
      {
        id: 'atap',
        label: 'Atap Limas',
        icon: 'roof',
        hotspot: { leftPct: 33, topPct: 16, widthPct: 24, heightPct: 18 },
        hint: 'Pelindung puncak bangunan bertingkat',
        fact: 'Atap Limas bertingkat khas rumah panggung Melayu mengalirkan hujan tropis sekaligus memberi kesan megah pada bangunan museum.'
      },
      {
        id: 'tangga',
        label: 'Tangga',
        icon: 'stairs',
        hotspot: { leftPct: 13, topPct: 58, widthPct: 22, heightPct: 25 },
        hint: 'Akses naik menuju beranda panggung',
        fact: 'Tangga kayu tradisional menghubungkan halaman dengan lantai panggung yang ditinggikan.'
      },
      {
        id: 'pilar',
        label: 'Pilar',
        icon: 'pillar',
        hotspot: { leftPct: 56, topPct: 62, widthPct: 24, heightPct: 26 },
        hint: 'Tiang kayu penyangga kolong rumah',
        fact: 'Pilar kayu ulin menyangga konstruksi panggung agar rumah aman dari genangan air, pasang sungai, dan gangguan satwa liar.'
      }
    ]
  }
};

/* ============================================================================
 * HERITAGE CHALLENGE LANTAI 2 — Data Soal & Pengetahuan Lantai 2 Museum
 * ============================================================================
 * Referensi materi: 14 Koleksi Lantai 2 (Galeri Lantai 2, Tokoh dan Pahlawan,
 * Sejarah dan Budaya, serta Galeri Foto / Jejak Ketapang).
 * ============================================================================ */

window.heritageQuizDataFloor2 = {
  meta: {
    floor: 2,
    title: 'HERITAGE CHALLENGE • LT. 2',
    subtitle: 'Bekesah Sejarah · Lantai 2 Museum Ketapang',
    storageKey: 'ketapang-heritage-f2-progress',
    pointsPerCorrect: 10,
    maxScore: 100,
    roundLabels: {
      matchHeritage: 'Match the Heritage',
      royalTimeline: 'The Ketapang Timeline',
      traditionalHouse: 'Complete the Longhouse'
    }
  },

  /* Babak 1: Mencocokkan warisan alam, permainan, dan ritual Lantai 2 */
  matchHeritage: {
    id: 'matchHeritage',
    title: 'MATCH THE HERITAGE',
    instruction: 'Pasangkan setiap warisan Lantai 2 dengan informasi yang tepat!',
    subhint: 'Ingat kembali koleksi Galeri Lantai 2 dan ruang Sejarah & Budaya!',
    defaultHint: 'Gunakan pengetahuan dari koleksi Lantai 2 (Taman Nasional Gunung Palung, Tengkuyung Berambeh, & Baboretn)!',
    maxPoints: 40,
    perfectBonus: 10,
    wrongPenalty: 5,
    pairs: [
      {
        id: 'tngp',
        leftLabel: 'Taman Nasional Gunung Palung',
        leftIcon: 'forest',
        rightLabel: 'Habitat orangutan & rangkong',
        rightIcon: 'orangutan',
        fact: 'Di Galeri Lantai 2, Taman Nasional Gunung Palung (~108.044 ha) melindungi ekosistem mangrove hingga pegunungan dan menjadi rumah orangutan Kalimantan.'
      },
      {
        id: 'tengkuyung',
        leftLabel: 'Tengkuyung Berambeh',
        leftIcon: 'tengkuyung',
        rightLabel: 'Warisan Budaya Takbenda 2025',
        rightIcon: 'trophy_badge',
        fact: 'Permainan tradisional Dayak Ketapang memakai cangkang siput sungai ini resmi ditetapkan sebagai Warisan Budaya Takbenda (WBTb) Indonesia pada 10 Oktober 2025.'
      },
      {
        id: 'baboretn',
        leftLabel: 'Baboretn Dayak Simpakng',
        leftIcon: 'sacred_herb',
        rightLabel: 'Pengobatan & nyanyian Rayah Boretn',
        rightIcon: 'hornbill',
        fact: 'Di ruang Sejarah & Budaya Lantai 2, Baboretn dipimpin oleh boretn dan pabayu yang melantunkan nyanyian sakral Rayah Boretn.'
      }
    ],
    extraLantai2Pool: [
      {
        id: 'pawan',
        leftLabel: 'Sungai Pawan',
        leftIcon: 'river',
        rightLabel: 'Nadi perdagangan & sejarah Ketapang',
        rightIcon: 'heritage_hall',
        fact: 'Sungai Pawan bermuara di Laut Natuna dan sejak dahulu menjadi jalur transportasi perahu, perdagangan, serta pusat peradaban Kerajaan Matan.'
      },
      {
        id: 'rebana',
        leftLabel: 'Rebana Melayu Kayong',
        leftIcon: 'drum',
        rightLabel: 'Bawa, Ganjil/Seling, dan Gedug',
        rightIcon: 'crown',
        fact: 'Kesenian rebana Melayu di Ketapang memadukan peran Bawa, Ganjil/Seling, dan Gedug dalam acara adat dan keagamaan sejak masa Tanjungpura.'
      },
      {
        id: 'kelenteng',
        leftLabel: 'Kelenteng Tua Pek Kong',
        leftIcon: 'heritage_hall',
        rightLabel: 'Saksi keberagaman di Delta Pawan',
        rightIcon: 'trophy_badge',
        fact: 'Berdiri di Jalan Merdeka selama lebih dari 130 tahun, Kelenteng Tua Pek Kong mencerminkan sejarah keberagaman masyarakat Ketapang.'
      }
    ]
  },

  /* Babak 2: Kronologi Jejak Peradaban & Tokoh Lantai 2 */
  royalTimeline: {
    id: 'royalTimeline',
    title: 'THE KETAPANG TIMELINE',
    instruction: 'Susun tonggak sejarah Ketapang (materi Lantai 2) dari masa paling awal hingga kini!',
    defaultHint: 'Ingat urutan dari situs Negeri Baru (1418) → para pejuang (1914–1945) → Masjid At-Taqwa & WBTb (1952–2025)!',
    finalFact: 'Situs Negeri Baru & Makam Keramat Sembilan (1418) → Perjuangan Panglima Tentemak & Rahadi Oesman (1914–1945) → Masjid At-Taqwa (1952) & WBTb Tengkuyung Berambeh (2025).',
    maxPoints: 30,
    wrongPenalty: 5,
    minPoints: 10,
    events: [
      {
        id: 'negeribaru',
        order: 1,
        title: 'Jejak Awal Negeri Baru & Islam (1418)',
        clue: 'Situs Candi Negeri Baru & batu nisan Makam Keramat Sembilan (1340 Saka)',
        fact: 'Kompleks Candi Negeri Baru dan Makam Keramat Sembilan bertarikh 1340 Saka (1418 M) menjadi bukti sejarah panjang peradaban di Benua Kayong.'
      },
      {
        id: 'pejuang',
        order: 2,
        title: 'Perlawanan & Pejuang Ketapang (1914–1945)',
        clue: 'Panglima Tentemak (1914), dr. Agoesdjam (1943–1944), & Rahadi Oesman (1945)',
        fact: 'Panglima Tentemak berjuang dalam Perang Pebihingan 1914, dr. Agoesdjam mengabdi hingga Peristiwa Mandor 1944, dan Rahadi Oesman gugur di Sungai Besar tahun 1945.'
      },
      {
        id: 'masjid_wbtb',
        order: 3,
        title: 'Masjid At-Taqwa & WBTb Kini (1952–2025)',
        clue: 'Masjid At-Taqwa mulai digunakan (1952) hingga Tengkuyung Berambeh jadi WBTb (2025)',
        fact: 'Masjid At-Taqwa diresmikan pada 10 November 1952 sebagai penerus Masjid Jami, dan Tengkuyung Berambeh diakui sebagai WBTb Indonesia pada 2025.'
      }
    ]
  },

  /* Babak 3: Melengkapi Rumah Panjang (Rumah Betang Dayak, Galeri Lantai 2) */
  traditionalHouse: {
    id: 'traditionalHouse',
    title: 'COMPLETE THE LONGHOUSE',
    instruction: 'Lengkapi bagian Rumah Panjang (Betang) Dayak dengan komponen yang tepat!',
    illustration: 'longhouse',
    defaultHint: 'Amati konstruksi panggung Rumah Panjang di Galeri Lantai 2: atap sirap memanjang, serambi bersama, dan tiang panggung tinggi.',
    maxPoints: 30,
    wrongPenalty: 5,
    minPoints: 10,
    parts: [
      {
        id: 'atap_sirap',
        label: 'Atap Sirap',
        icon: 'shingle_roof',
        hotspot: { leftPct: 33, topPct: 14, widthPct: 28, heightPct: 19 },
        hint: 'Pelindung puncak bangunan memanjang',
        fact: 'Atap kayu sirap memanjang menaungi seluruh bilik keluarga serta serambi bersama di dalam Rumah Panjang Dayak.'
      },
      {
        id: 'serambi',
        label: 'Serambi Bersama',
        icon: 'veranda',
        hotspot: { leftPct: 14, topPct: 45, widthPct: 28, heightPct: 20 },
        hint: 'Ruang musyawarah & kebersamaan warga',
        fact: 'Serambi atau ruang bersama di Rumah Panjang menjadi tempat bermusyawarah, menerima tamu, melaksanakan adat, dan mewariskan cerita leluhur.'
      },
      {
        id: 'tiang_panggung',
        label: 'Tiang Panggung',
        icon: 'stilt_pillar',
        hotspot: { leftPct: 54, topPct: 65, widthPct: 28, heightPct: 25 },
        hint: 'Penyangga tinggi pencegah banjir & satwa',
        fact: 'Tiang kayu tinggi meninggikan lantai Rumah Panjang agar aman dari genangan air, pasang sungai, serta gangguan binatang liar.'
      }
    ]
  }
};

window.heritageQuizDatasets = {
  floor1: window.heritageQuizData,
  floor2: window.heritageQuizDataFloor2
};
