// Tata letak dunia, warna tiap zona, dan kuis paspor.
// Koordinat: x ke timur, z ke selatan. Pohon Ketapang raksasa ada di (0, 0).

/** Gelanggang gasing di tanah lapang barat Bundaran Ale-Ale. TIANG: letak tiang bendera terhadap pusatnya. */
export const GELANGGANG = { x: -1, z: 60, r: 7, y: 1.84, tinggiTiang: 3.3, TIANG: [[-5.2, 3.9], [-6.3, -.9], [-4.4, -5.0], [.6, -6.4], [5.4, -5.3]] };

export const ZONA = {
  aleale: {
    nama: 'Bundaran Ale-Ale', sub: 'Gerbang Kota Ketapang', x: 20, z: 60, r: 20, y: 1.9,
    warna: '#f2b632', ikon: 'kerang', pemandu: 'Mak Long Siti',
    selesai: 'Bundaran kota kembali ramai. Ale-ale bersinar lagi!',
    kuis: [
      ['Kerang apa yang menjadi bentuk monumen kebanggaan Kota Ketapang?', ['Ale-ale', 'Kerang hijau', 'Tiram'], 0],
      ['Tugu Ale-Ale berdiri tidak jauh dari jembatan apa?', ['Jembatan Kapuas', 'Jembatan Pawan I', 'Jembatan Landak'], 1],
      ['Hiasan kepala pria pada busana adat Melayu Ketapang disebut?', ['Blangkon', 'Udeng', 'Tanjak'], 2],
    ],
  },
  keraton: {
    nama: 'Keraton Matan', sub: 'Istana di Muliakerta', x: 70, z: 30, r: 23, y: 2.6,
    warna: '#ffce3a', ikon: 'mahkota', pemandu: 'Datok Keraton',
    selesai: 'Kuning keraton kembali cerah. Kisah raja-raja Matan terjaga!',
    kuis: [
      ['Kerajaan Matan berakar dari kerajaan apa?', ['Kutai', 'Tanjungpura', 'Majapahit'], 1],
      ['Siapa penguasa terakhir Kerajaan Matan?', ['Gusti Muhammad Saunan', 'Opu Daeng Menambon', 'Pangeran Agung'], 0],
      ['Lima bersaudara Bugis yang membantu Sultan Muhammad Zainuddin dikenal sebagai?', ['Opu Lima', 'Panca Datuk', 'Lima Hulubalang'], 0],
    ],
  },
  melayu: {
    nama: 'Kampung Melayu', sub: 'Syair, rebana, dan kain pelangi', x: 72, z: -28, r: 21, y: 2.2,
    warna: '#4fc08d', ikon: 'kain', pemandu: 'Encik Rahimah',
    selesai: 'Syair terdengar lagi dari serambi. Kain pelangi kembali berwarna!',
    kuis: [
      ['Mengapa disebut Syair Gulung?', ['Penyairnya berguling', 'Naskahnya digulung', 'Dibaca di atas ombak'], 1],
      ['Tangga pada upacara Tinjak Tanah dibuat dari apa?', ['Tebu', 'Bambu kuning', 'Rotan'], 0],
      ['Teknik pewarnaan Kain Pelangi disebut?', ['Mencanting', 'Melangi', 'Menyongket'], 1],
    ],
  },
  hutan: {
    nama: 'Gunung Palung', sub: 'Jantung hutan Kalimantan', x: 30, z: -78, r: 18, y: 2.4,
    warna: '#58c04c', ikon: 'daun', pemandu: 'Bang Rimba',
    selesai: 'Hutan bernapas lagi. Enggang dan orangutan pulang!',
    kuis: [
      ['Mengapa rangkong dijuluki petani hutan?', ['Karena menyebar biji', 'Karena membuat sarang di sawah', 'Karena memakan hama padi'], 0],
      ['Gunung Palung resmi menjadi taman nasional pada tahun?', ['1937', '1990', '2017'], 1],
      ['Nama ilmiah orangutan Kalimantan adalah?', ['Pongo pygmaeus', 'Pongo abelii', 'Nasalis larvatus'], 0],
    ],
  },
  dayak: {
    nama: 'Kampung Dayak', sub: 'Di beranda Rumah Panjang', x: -68, z: -42, r: 27, y: 3.0,
    warna: '#e8553a', ikon: 'perisai', pemandu: 'Apai Lintang',
    selesai: 'Gong berbunyi dari Rumah Panjang. Kampung hidup kembali!',
    kuis: [
      ['Jurongk adalah tempat menyimpan apa?', ['Padi', 'Perahu', 'Gong'], 0],
      ['Ritual Ngalu dilakukan untuk?', ['Menanam padi', 'Menyambut tamu', 'Memanggil hujan'], 1],
      ['Tengkuyung Berambeh dimainkan dengan cangkang apa?', ['Kerang ale-ale', 'Siput sungai', 'Penyu'], 1],
    ],
  },
  negeribaru: {
    nama: 'Negeri Baru', sub: 'Jejak iman dan peradaban', x: -82, z: 24, r: 24, y: 2.3,
    warna: '#e07a5f', ikon: 'candi', pemandu: 'Ko Aliong',
    selesai: 'Candi, makam, masjid, dan kelenteng kembali bercerita berdampingan.',
    kuis: [
      ['Candi Negeri Baru tersusun dari bahan apa?', ['Batu andesit', 'Bata merah', 'Kayu ulin'], 1],
      ['Tahun 1340 Saka pada kompleks makam kuno setara dengan?', ['1418 Masehi', '1340 Masehi', '1602 Masehi'], 0],
      ['Masjid Jami menjadi cikal bakal masjid apa?', ['Masjid At-Taqwa', 'Masjid Mujahidin', 'Masjid Raya Pontianak'], 0],
    ],
  },
  pahlawan: {
    nama: 'Taman Pahlawan', sub: 'Mereka yang menjaga negeri', x: -56, z: 74, r: 17, y: 2.2,
    warna: '#e23d3d', ikon: 'bintang', pemandu: 'Kakek Hasan',
    selesai: 'Merah Putih berkibar. Nama para pejuang tidak akan dilupakan.',
    kuis: [
      ['Rahadi Oesman gugur dalam pertempuran di?', ['Tumbang Titi', 'Sungai Besar', 'Sukadana'], 1],
      ['Perang Pebihingan tahun 1914 dipicu oleh?', ['Pungutan pajak Belanda', 'Perebutan takhta', 'Perdagangan rempah'], 0],
      ['Dokter Agoesdjam menempuh pendidikan di?', ['STOVIA', 'Leiden', 'Kyoto'], 0],
    ],
  },
  pasar: {
    nama: 'Pasar Tepian', sub: 'Rasa pesisir dan karya UMKM', x: 66, z: 78, r: 18, y: 1.8,
    warna: '#ff8a4c', ikon: 'keranjang', pemandu: 'Kak Mina',
    selesai: 'Wangi lempok dan amplang memenuhi pasar lagi!',
    kuis: [
      ['Lempok durian tradisional tidak memakai bahan apa?', ['Gula', 'Tepung', 'Durian'], 1],
      ['Bahan utama amplang adalah daging?', ['Ikan', 'Ayam', 'Udang'], 0],
      ['Ale-ale hidup di perairan?', ['Air payau', 'Air terjun', 'Laut dalam'], 0],
    ],
  },
  pohon: {
    nama: 'Pohon Ketapang', sub: 'Tempat semua kisah berakar', x: 0, z: 0, r: 19, y: 4.4,
    warna: '#7ed957', ikon: 'pohon', pemandu: 'Penjaga Pohon',
    selesai: 'Akar pohon berdenyut hangat. Ia mengingat asalnya!',
    kuis: [
      ['Kapak apa yang akhirnya menumbangkan pohon Ketapang raksasa?', ['Kapak emas', 'Kapak batu', 'Kapak perak'], 2],
      ['Dalam legenda, batang pohon itu berubah menjadi?', ['Gunung Palung', 'Sungai Pawan', 'Pulau Karimata'], 1],
      ['Sungai Pawan bermuara di?', ['Laut Natuna', 'Laut Jawa', 'Selat Makassar'], 0],
    ],
  },
};
export const URUT = ['aleale', 'pohon', 'keraton', 'melayu', 'pasar', 'hutan', 'dayak', 'negeribaru', 'pahlawan'];

// Sungai Pawan: dari kaki air terjun Gunung Palung sampai muara di selatan.
export const SUNGAI = [[44, -104], [36, -96], [14, -92], [2, -72], [-12, -50], [-26, -30], [-31, -6], [-29, 18], [-24, 42], [-22, 66], [-26, 92], [-34, 124], [-40, 150]];
export const LEBAR = 7;

// Jalan setapak. Angka terakhir adalah lebar.
export const JALAN = [
  [[20, 100], [20, 88], [20, 60], 4.2],
  [[20, 60], [14, 40], [6, 20], 3.8],
  [[20, 60], [44, 48], [60, 40], 3.4],
  [[20, 60], [42, 72], [60, 78], 3.4],
  [[70, 34], [74, 8], [72, -22], 3.2],
  [[14, 14], [40, 8], [58, 26], 3.0],
  [[14, -14], [40, -24], [62, -28], 3.0],
  [[72, -32], [54, -58], [34, -74], 3.0],
  [[4, -20], [16, -48], [26, -70], 2.8],
  [[-14, -13], [-24, -20], [-46, -31], [-58, -36], 3.2],
  [[4, 21], [-10, 37], [-24, 41], [-42, 42], [-56, 34], [-72, 26], 3.6],
  [[-66, -32], [-80, -8], [-82, 16], 3.0],
  [[-44, 43], [-54, 58], [-56, 70], 3.0],
  [[-80, 30], [-72, 54], [-60, 70], 2.8],
  [[20, 88], [44, 92], [60, 84], 3.0],
];
