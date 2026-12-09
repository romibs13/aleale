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
