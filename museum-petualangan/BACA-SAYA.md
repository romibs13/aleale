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
| E | Dengarkan, sapa, atau main |
| G | Daftar mini game |
| P / M / Esc | Paspor / Peta / Pengaturan |
| Seret tetikus, roda | Putar dan dekatkan kamera |

Di ponsel: sisi kiri layar untuk jalan, sisi kanan untuk melihat.

## Permainan kecil

Tekan `G` atau tombol **Mini game** di kanan atas untuk melihat daftarnya. Pilih **Ke sana** untuk langsung tiba, atau **Tuntun jalan** untuk mengikuti cahaya biru. Di peta, mini game ditandai ikon biru. Berdiri di lingkaran emas lalu tekan E untuk bermain: **Surut Pantai** (Pantai Pasar Tepian), gamelan, **Jaga Sungai Pawan** (dermaga Sungai Pawan), batik, **Rimba Sumpit** (Kampung Dayak), dan **Terbang Palung** (zona Gunung Palung).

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

## Dipakai museum lama

Museum lama membuka Surut Pantai dan Jaga Sungai Pawan dari `museum-petualangan/main/`. Jadi saat mengunggah museum lama, folder `museum-petualangan/` harus ikut. Setelah mengubah kedua permainan itu, naikkan nomor versi `V` di `sw.js` milik museum lama supaya pengunjung mendapat versi baru.

## Mengubah isi

- `js/koleksi.js`: teks kisah, foto, dialog, dan produk UMKM (nama, harga, WhatsApp).
- `js/zona.js`: nama tempat, pemandu, dan soal kuis.
- `js/ale.js`: bentuk, warna, dan gerakan ale-ale yang dikumpulkan.
- `js/teman.js`: daftar teman perjalanan (`TEMAN`: nama, sebutan, warna) dan perilaku Uci di museum. Model Uci dipinjam dari `main/terbang/uci.js`, jadi folder itu harus ikut diunggah. Burung Tingang ada di `js/tokoh.js`.
- `foto/`, `suara/`, `musik/`: berkas media. Suara dinamai `<id>_<nomor baris>.mp3`.
