# Bekesah Sejarah · Museum Petualangan

Versi gim dari Museum Virtual Ketapang. Folder ini berdiri sendiri; museum lama tidak diubah.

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

Tekan `G` atau tombol **Mini game** di kanan atas untuk melihat daftarnya. Pilih **Ke sana** untuk langsung tiba, atau **Tuntun jalan** untuk mengikuti cahaya biru. Di peta, mini game ditandai ikon biru. Berdiri di lingkaran emas lalu tekan E untuk bermain: ale-ale, gamelan, **Jaga Sungai Pawan** (dermaga Sungai Pawan), batik, **Rimba Sumpit** (Kampung Dayak), dan **Terbang Palung** (zona Gunung Palung).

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

## Mengubah isi

- `js/koleksi.js`: teks kisah, foto, dialog, dan produk UMKM (nama, harga, WhatsApp).
- `js/zona.js`: nama tempat, pemandu, dan soal kuis.
- `foto/`, `suara/`, `musik/`: berkas media. Suara dinamai `<id>_<nomor baris>.mp3`.
