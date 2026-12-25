# Bekesah Sejarah · Museum Petualangan

Versi gim dari Museum Virtual Ketapang. Folder ini berdiri sendiri; museum lama memakai dua mini game dari sini (lihat **Dipakai museum lama**).

## Membuka

- **Di komputer:** klik dua kali `mulai.bat` (butuh Node.js). Membuka `index.html` langsung dari folder tidak bisa, karena peramban memblokir modul JavaScript dari `file://`.
- **Di hosting:** unggah seluruh isi folder, lalu buka `index.html`. Three.js dan huruf diambil dari internet.

## Cara bermain

Kabut Lupa memudarkan warna pulau. Dengarkan 36 kisah di sembilan tempat agar warnanya kembali, jawab uji paspor, lalu naik ke puncak pohon Ketapang dan bunyikan Gong Agung.

| Tombol | Fungsi |
|---|---|
| WASD atau panah | Jalan |
| Shift | Lari |
| Spasi | Lompat; tahan di udara untuk melayang (setelah 10 ale-ale) |
| E | Dengarkan, sapa, main, elus sapi atau kucing, beri makan ayam |
| F | Beri rumput pada sapi; tunjukkan papan pada titipan Teka-teki Penjaga |
| G | Daftar mini game |
| P / M / Esc | Paspor / Peta / Pengaturan |
| Seret tetikus, roda | Putar dan dekatkan kamera |

Di ponsel: sisi kiri layar untuk jalan, sisi kanan untuk melihat.

**Suasana:** pilih **Cerah** atau **Senja** di layar judul atau di Pengaturan. **Malam** terbuka setelah Gong Agung dibunyikan. Pilihan disimpan di peramban pengunjung. Warna dan tinggi matahari senja diatur di `SENJA` dalam `js/main.js`; warna awan, air, dan pijar matahari di `js/dunia.js` (cari `uSenja`).

## Titipan Warga

Tiga warga meminta tolong. Titipan terbuka setelah dua papan di tempatnya didengar, ditandai gulungan emas di atas kepala pemberinya. Tidak wajib, dan bisa ditunda atau dilanjutkan dari **Paspor**, bagian **Titipan Warga**.

| Titipan | Pemberi | Yang dilakukan | Hadiah |
|---|---|---|---|
| Lembar yang Terbang | Penyair, Kampung Melayu | Kejar tiga lembar syair; tiap lembar terbang sekali sebelum bisa dipungut | Gulungan syair di punggung |
| Pulang ke Induk | Penyambut tamu, Kampung Dayak | Dengarkan cicit, dekati dengan berjalan, antar anak ayam ke induknya. Berlari membuat mereka berhenti | Si Kuning, anak ayam yang mengikuti pemain |
| Teka-teki Penjaga | Penjaga, Keraton Matan | Tunjukkan papan yang cocok dengan tiga teka-teki | Lentera, menyala saat Senja dan Malam |

Setiap titipan juga memberi satu bait syair, yang dibacakan lagi saat Gong Agung dibunyikan. Setelah ketiganya selesai, terbuka bait penutup dan **Piagam Penjaga Kisah**, gambar 1080×1350 yang bisa disimpan atau dibagikan. Piagam dibuat di peramban pengunjung; namanya tidak dikirim ke mana pun. Semua hadiah hanya ada di dalam gim.

## Permainan kecil

Tekan `G` atau tombol **Mini game** di kanan atas untuk melihat daftarnya. Pilih **Ke sana** untuk langsung tiba, atau **Tuntun jalan** untuk mengikuti cahaya biru. Di peta, mini game ditandai ikon biru. Berdiri di lingkaran emas lalu tekan E untuk bermain: **Surut Pantai** (Pantai Pasar Tepian), **Memukul gamelan** (rumah panjang di Kampung Dayak), **Jaga Sungai Pawan** (dermaga Sungai Pawan), **Membatik Pucuk Rebung** (Kampung Melayu), **Rimba Sumpit** (Kampung Dayak), dan **Terbang Palung** (zona Gunung Palung). Khusus **Pangkak Gasing**, tidak ada lingkaran emas: datangi warga yang sedang bermain gasing di gelanggang tanah dekat Bundaran, lalu tekan E untuk ikut.

Pangkak Gasing: dua babak menang. **Lilit** (gerakkan tetikus atau jari melingkar, tetap dan tidak terlalu cepat), **bidik** (tekan dan tahan, geser ke gasing lawan, lepas saat lingkarannya kecil), **sentak** (klik saat dua lingkaran bertemu). Gasing yang keluar dari garis atau lebih dulu rebah, kalah. Dengan papan ketik: tahan `Spasi` untuk melilit dan membidik, panah untuk menggeser bidikan. Lawannya Udin, Bang Jali, lalu Tok Usu; menang membuka gasing Nangka, Belian, dan Berukir. Bisa juga dibuka langsung di `main/gasing-game.html`. Nama lawan rekaan dan aturannya disederhanakan, jadi cocokkan dulu istilah dan aturan setempat dengan budayawan.

- `main/gasing/main.js`: lawan (`LAWAN`: nama, tenaga putar `s`, gerak, lama melilit, suasana), banyak lilitan (`PUTARAN`), pukulan (`tumbuk`), kamera (`sudut`), tingkat mutu (`MUTU`).
- `main/gasing/arena.js`: cahaya tiap suasana dan penonton. `efek.js`: debu, serpih, jejak paksi, lingkar bidik. `bunyi.js`: suara.
- `js/gasing.js`: bentuk, berat, dan putaran tiap gasing (`GASING`), tali, benturan. `js/gelanggang.js`: warga yang bermain di dunia museum. Letaknya `GELANGGANG` di `js/zona.js`.
- Permainan ini memakai dunia museum (`js/`) dan mesin suara `main/terbang/bunyi.js`, jadi unggah semuanya bersama.

Surut Pantai: sepasang lubang kecil di pasir basah adalah tanda ale-ale, satu lubang lebar yang dikelilingi butir pasir adalah sarang kepiting. Pilih alatnya: **Pengeruk** (tekan di belakang lubang lalu tarik ke bawah; pasir terkupas, ale-ale muncul, lalu ketuk untuk memungutnya sebelum membenam lagi; beberapa ale-ale sekali tarik mendapat bonus) atau **Tangan** (usap bolak-balik di atas satu lubang). Bandingkan ale-ale dengan lingkaran, lalu pilih **Bawa** (panah bawah) atau **Lepas** (panah atas). `Spasi` menyuruh Uci mengantar isi keranjang ke lanjung; makin banyak sekali angkut, makin besar bonusnya. Ombak besar menyeret setengah isi keranjang. Dengan papan ketik: panah menggerakkan alat, tahan `Enter` untuk menarik pengeruk atau menggali, tekan `Enter` lagi untuk memungut ale-ale yang muncul. Di ponsel: tarik atau usap pasir dengan jari, lalu ketuk tombolnya. Bisa juga dibuka langsung di `main/aleale-game.html`.

- `main/aleale/main.js`: aturan tiap babak (`BABAK`: lama, kepiting, ombak, laju ale-ale), alat (`ALAT`: pengeruk, tangan), laju tarikan (`TARIK`), lama ale-ale tergeletak (`MUNCUL`), batas medali (`TARGET`), isi keranjang (`MUAT`), nilai, fakta di layar hasil.
- `main/aleale/pantai.js`: pasir yang bisa digali, laut, langit, hiasan. `benda.js`: ale-ale, tanda, kepiting, keranjang, tangan dan pengeruk (`Penggali`, lebar bilahnya `LEBAR`), Uci. `bunyi.js`: suara.
- Folder `main/aleale/` memakai berkas di `main/terbang/` dan `main/sumpit/alat.js`, jadi unggah ketiganya.
- `main/aleale-lama.html`: permainan ale-ale versi lama, disimpan sebagai cadangan. Untuk memakainya lagi, ganti namanya menjadi `aleale-game.html`.

Jaga Sungai Pawan: `W` `S` mengayuh, `A` `D` belok, klik di air untuk menebar jala ke titik itu, atau `Spasi` untuk membidik otomatis. Lingkaran merah berarti ada gerombol ikan: tunggu sampai lewat. Dekati gelembung lalu tekan `Spasi` supaya Embun menyelam mengambil sampah yang tenggelam. Di ponsel: geser jari untuk mengayuh, ketuk air untuk menebar jala. Bisa juga dibuka langsung di `main/pawan-game.html`.

- `main/pawan/main.js`: letak sampah dan ikan (`RUTE`), batas waktu, rasa mengayuh, jala, kamera, hasil.
- `main/pawan/sungai.js`: alur sungai, air, hutan, kampung, ikan. `awak.js`: sampan, Uci, Embun, jala, bentuk sampah. `bunyi.js`: suara.
- Folder `main/pawan/` memakai berkas di `main/terbang/`, jadi unggah keduanya.

Rimba Sumpit: gerakkan tetikus untuk membidik, tahan klik untuk menarik napas, lepas saat lingkaran di tengah layar berwarna emas. Dengan papan ketik: tombol panah atau `W` `A` `S` `D` membidik, tahan lalu lepas `Spasi` meniup. Di ponsel: sentuh dan geser untuk membidik, angkat jari untuk meniup. Mengenai tangkai bernilai dua kali buahnya. Jangan kena sarang lebah. Tidak memakai kamera. Bisa juga dibuka langsung di `main/sumpit-game.html`.

- `main/sumpit/main.js`: letak buah (`BUAHAN`), sarang lebah (`SARANG`), jumlah damek, angin, dan batas waktu (`RUTE`), rasa membidik, nilai, hasil.
- `main/sumpit/rimba.js`: jalan, hutan, dahan, riam, rumah panjang. `alat.js`: sumpit, tangan, damek, bentuk buah, lebah, Durian Raja, Uci. `bunyi.js`: suara.
- Folder `main/sumpit/` memakai berkas di `main/terbang/`, jadi unggah keduanya.

Terbang Palung: `Spasi` untuk melompat dari tebing, `W` naik, `S` turun, `A` `D` belok, `Spasi` di udara untuk berputar dan melaju, `Spasi` di atas danau untuk terjun. Di ponsel: geser jari untuk mengarahkan, ketuk untuk `Spasi`. Bisa juga dibuka langsung di `main/terbang-game.html`.

- `main/terbang/main.js`: letak cincin (`RUTE`), rasa terbang, kamera, hasil.
- `main/terbang/uci.js`: tokoh Uci dan gerakannya. `alam.js`: lembah, hutan, air, cahaya. `bunyi.js`: suara.

Membatik Pucuk Rebung: ciduk malam panas dari wajan, lalu goreskan canting mengikuti sketsa pada kain. Malam yang terlalu panas menetes, jadi tiup dulu; yang mulai dingin membeku, jadi ciduk lagi. Gores pelan tanpa berhenti: garis yang putus membuat warna merembes keluar. Setelah itu warnai motif dengan kuas, celup kain, lalu celup-angkat di dandang sampai malam luruh dan motifnya muncul. Dengan tetikus: tahan klik dan seret untuk menggores, klik wajan untuk menciduk, tahan klik untuk merendam. Dengan papan ketik: tahan `Spasi` sambil menekan tombol panah, `C` menciduk, `T` meniup, `1` sampai `5` memilih warna, `N` lanjut, `Esc` jeda. Di ponsel: seret jari; ujung canting ada sedikit di atas jari. Kesulitan? Buka **Jeda**, lalu pilih **Bantu canting satu motif** atau **Bantu warnai satu motif**. Bisa juga dibuka langsung di `main/batik-game.html`.

- `main/batik/main.js`: tahap permainan, masukan, nilai, hasil. `kain.js`: kain, garis malam, warna yang merembes, motif. `bengkel.js`: tempat membatik, canting, tangan, wajan, dandang. `dasar.js`: alat bantu gambar. `bunyi.js`: suara.
- Kain yang sudah jadi disimpan di peramban pengunjung (`localStorage`, kunci `bekesah-batik`). Folder `main/batik/` memakai `main/terbang/bunyi.js`.

Memukul gamelan (Begamal): pukul lima alat dengan tombol `A` `S` `D` `F` `G` (atau `1` sampai `5`), tetikus, atau sentuhan. Di **Malam Begamal**, dengarkan pola, tirukan pelan, ikuti irama saat cahaya menyentuh alat, lalu mainkan dari ingatan. Tutup tiap babak dengan memukul Ketawak. **Latih satu pola** untuk berlatih, **Main bebas** untuk mencoba alat sesuka hati; **Ulangi iramaku** memutar kembali pukulanmu. `Esc` atau `P` untuk jeda. Bisa juga dibuka langsung di `main/gamelan.html`.

- `main/gamelan/main.js`: urutan pola (`POLA`), tempo (`TEMPO`), batas medali (`MEDALI`), masukan, kamera. `alat.js`: lima alat, tabuh, tangan, letaknya (`TATA`). `warga.js`: penari dan warga. `panggung.js`: serambi, langit, cahaya. `bunyi.js`: suara gong dan gendang, seluruhnya dibuat kode, bukan rekaman.
- Folder `main/gamelan/` memakai `js/dunia.js`, `js/tokoh.js`, dan `main/sumpit/alat.js`, jadi unggah semuanya. `main/gamelan-game.js`, `main/gamelan-game.css`, dan `main/gamelan/baru.html` tidak dipakai lagi dan boleh dihapus.

## Dipakai museum lama

Museum lama membuka Surut Pantai dan Jaga Sungai Pawan dari `museum-petualangan/main/`. Jadi saat mengunggah museum lama, folder `museum-petualangan/` harus ikut. Setelah mengubah kedua permainan itu, naikkan nomor versi `V` di `sw.js` milik museum lama supaya pengunjung mendapat versi baru.

## Mengubah isi

- `js/koleksi.js`: teks kisah, foto, dialog, dan produk UMKM (nama, harga, WhatsApp).
- `js/zona.js`: nama tempat, pemandu, dan soal kuis.
- `js/ale.js`: bentuk, warna, dan gerakan ale-ale yang dikumpulkan.
- `js/teman.js`: daftar teman perjalanan (`TEMAN`: nama, sebutan, warna) dan perilaku Uci di museum. Model Uci dipinjam dari `main/terbang/uci.js`, jadi folder itu harus ikut diunggah. Burung Tingang ada di `js/tokoh.js`.
- `js/tempat.js`: bangunan dan letak warga. `orang(p, x, z, arah, rupa, gerak)` menaruh warga di tanah atau lantai yang ada di titik itu; isi `y` hanya bila ia berdiri di atas benda lain, misalnya tikar atau alas patung.
- `js/langkah.js`: jalan pemandu. Pemandu memutari papan, orang, dan pagar, dan naik lewat tangga. Benda yang bisa ditembus pemain tetapi harus dihindari pemandu didaftarkan di `SEKAT` (`js/pabrik.js`).
- `js/ternak.js`: sapi, ayam, dan kucing. Letak dan jumlahnya di `KAWANAN` (x, z, jari-jari jelajah, isi), bentuk dan warna ayam juga di sini, jarak tampilnya di `PANDANG`, jarak munculnya bulu di `rinci`. Suaranya di `js/suara.js` (`sapi`, `ayam`, `kokok`, `kucing`, `dengkur`). Rumput di padang sapi dan halaman ayam otomatis lebih pendek; petaknya paling banyak 8 (`uPadang` di `js/dunia.js`).
- `js/satwa.js`: bentuk, warna, bulu, dan mata sapi dan kucing. Bentuk tubuhnya di `pahatSapi` dan `pahatKucing`, warnanya di `WARNA_SAPI` dan `WARNA_KUCING`, panjang bulunya di `BAHAN_BULU`. Jala yang rinci dipahat sedikit-sedikit sesudah layar judul tampil. Bila ukuran kepala atau leher diubah, cocokkan juga `JALUR` dan `MULUT` di `js/elus.js`.
- `js/elus.js`: adegan mengelus kucing (jongkok), mengelus sapi, dan menyuapi sapi dengan rumput. Tempat berdiri tokoh ada di `letak`, jalur usapan tangan di `JALUR`, titik mulut sapi di `MULUT`, sudut kamera di `pasangKamera`. Bergerak, melompat, menekan E, atau mengetuk layar mengakhiri adegan. Gerak tubuhnya memakai gerakan `sentuh` di `js/tokoh.js`.
- `js/titipan.js`: Titipan Warga. Percakapan, bait syair, dan hadiah ada di `TITIPAN`; bait penutup di `PENUTUP`; letak lembar syair di `LEMBAR`; letak anak ayam yang tersesat di `TERCECER`; teka-teki, petunjuk, dan id papan jawabannya di `TEKA`. Perilaku anak ayam ada di `js/ternak.js`. Kemajuannya disimpan bersama simpanan pemain, bagian `titipan`.
- `foto/`, `suara/`, `musik/`: berkas media. Suara dinamai `<id>_<nomor baris>.mp3`.
