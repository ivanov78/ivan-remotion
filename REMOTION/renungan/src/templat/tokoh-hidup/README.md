# Templat "Tokoh Hidup" (baru, status uji)

Untuk episode yang diisi tokoh kartun PNG transparan tanpa latar bergambar. Latar hanya warna krem polos dengan cahaya lembut. Tokoh diberi animasi halus, caption sinkron kata, dan SFX lembut.

## Pakai
Syarat: tahap 1 selesai (`transcript/kata.json`, `audio/final.wav`, `audio/duck.json`) dan PNG transparan di `PROJECTS/ID/kartun/` (atau `--kartun FOLDER`).

```
node REMOTION/renungan/tokoh-hidup.mjs ID --render
```
Opsi: `--rev th-r02` versi baru, `--cuplikan DETIK` render awal saja, `--atur-ulang` membuat ulang adegan.json. Hasil di `out/ID/tokoh-hidup-REV.mp4`. Perlu Python dengan Pillow.

Langkah otomatis: PNG dipotong ke kotak isi dan dikecilkan, narasi dibagi per kalimat sebanyak gambar (urutan nama berkas), jenis gambar ditebak dari bentuknya, lalu render dan campur SFX.

## Animasi (sengaja kecil)
- masuk dengan pantulan pegas pendek, keluar memudar di akhir adegan
- `tokoh` (badan penuh): bernapas dari kaki, goyang kurang dari 1 derajat, bayangan lantai
- `separuh` (setengah badan): napas dari dasar, melayang sangat pelan, tanpa bayangan lantai
- `benda` (benda, grafik, banyak elemen): melayang dan miring pelan
- kamera mendorong 3,5 persen sepanjang adegan

## Yang bisa disetel
`PROJECTS/ID/tokoh-hidup/adegan.json`: tiap adegan punya `file`, `jenis`, `balik` (cermin), `startMs`; ada juga `warna`. Tidak ditimpa tanpa `--atur-ulang`. SFX di `aturan-sfx.json`.

## Gaya gambar
Gaya komik semi-realistis Kitab Suci pilihan Romo. Rujukan `rujukan-gaya.png`, aturan berkas dan prompt di [BRIEF-GAMBAR.md](BRIEF-GAMBAR.md). Hanya PNG transparan, satu tokoh per adegan, tanpa latar. PNG kartun kemeja merah di `public/kartun` hanya bahan uji.

## Aturan
- Tanpa musik kecuali diminta. SFX lembut -38 LUFS, jangan dinaikkan.
- Gambar tokoh orisinal proyek, tanpa tanda air atau logo pihak lain. Kirim gambar ke layanan luar hanya dengan izin.
- Tokoh bermata dan bermulut statis. Kedip dan bicara butuh gambar terpisah per lapisan (brief Antigravity belum dibuat).

## Batas uji
Diuji pada cuplikan 20 detik memakai 15 PNG di `public/kartun` pada narasi episode lain, jadi gambar tidak cocok dengan isi cerita. Hanya bingkai diam dan level audio yang diperiksa. Gerak penuh belum ditonton.

## Benda SVG bergerak (ditambah 18 Des 2026, episode "Payung yang tidak pernah berteduh")
Adegan boleh tanpa PNG tokoh dan memakai SVG dari `PROJECTS/ID/svg/`. Di `adegan.json`, tiap adegan menerima `palet` (indeks PALET, 0 sampai 10), `transisi` (`hati|tirai|lingkar|pita|payung|tetes|tanpa`), dan `benda`: daftar `{file, x, y, w, lapisan: belakang|depan, opa: [dari, ke], zoom: [dari, ke], geser: [x, y]}`. Gerak otomatis menurut nama berkas dan id di dalamnya: payung-terbuka dan payung-lelah (`#tetes1..3`, `#kering`), genangan (`#riak1..3`), lampu-teras (`#cahaya`, `#lampu`), hujan (`#lapis-dekat`, `#lapis-jauh`, ubin 1080x1920 yang diulang). Bunyi latar: `sfxLatar: [{id, dariMs, keMs, lufs}]` (diulang, maksimal -38 LUFS).

## Kartu penutup (opsional)
Di `adegan.json` tambahkan `"penutup": {"nama": "...", "sub": "...", "palet": 10}`. Sesudah adegan terakhir memudar muncul kartu: tanda songke (`Mark`), nama besar, baris kecil, kilau, dan SFX kilau lembut. Menambah sekitar 5,5 detik di akhir. Tanpa kunci `penutup` video berakhir seperti semula.

## Adegan foto (ditambah 19 Des 2026, episode "Jalan Menuju Yesus")
Foto asli jadi adegan. Taruh di `PROJECTS/ID/foto/asli/` dan versi jernih di `foto/jernih/` (nama sama; jernih didahulukan, skrip memperingatkan bila masih asli). Di `adegan.json`, adegan boleh berisi `foto: "nama"` (tanpa ekstensi) dengan:
- `mode`: `kartu` (bawaan: kartu berbingkai di atas latar foto yang sama, buram dan dilunakkan krem) atau `penuh` (layar penuh, kaki berkabut krem untuk teks)
- `rasio`: lebar/tinggi kartu (0.8 potret, 1.78 lanskap); bawaan rasio foto. Potret butuh foto beresolusi cukup
- `fokus` [x,y] 0..1 titik minat; `fokus2` kamera menyapu dari fokus ke fokus2; `zoom` [awal, akhir]; `geser` [x,y] persen; `miring` derajat awal kartu saat masuk
PNG tokoh yang belum ada tidak menggagalkan render: adegan tampil tanpa tokoh dan skrip memberi peringatan.
Batas uji: bingkai diam adegan foto dan cuplikan 24 detik dirender; gerak penuh dan wajah hasil jernih belum diperiksa manusia.

## Transisi koran dan tangkapan layar (ditambah 19 Des 2026, episode "Berdamai dengan masa lalu")
- Transisi `koran`: selembar koran penuh (kepala "HARIAN HATI", tajuk besar melintasi lipatan, foto halftone, kolom teks) menutup layar dari dua sisi, lalu terbelah di lipatan bergerigi dan kedua belahan menyingkir. Tajuk diatur lewat `koran: "BARIS1|BARIS2"` pada adegan tujuan. Menutup 6 bingkai, membuka 15 bingkai. SFX `halaman`.
- Adegan tangkapan layar: `foto: "nama"`, `mode: "tangkapan"`. Latar koran pudar, kartu terbelah dua yang bertemu di tengah, selotip, zoom pelan. `sorot: [{x, y, w, h, mulai, lama}]` (pecahan 0..1 dari gambar, detik dari awal adegan) membuat penanda kuning menyapu teks penting. Perbesar tangkapan beresolusi kecil 2 sampai 3 kali dulu (Lanczos) sebelum ditaruh di `foto/asli`.
- Gerak SVG baru menurut nama berkas dan ID: bingkai-foto (`#retak`), hati-retak (`#hati #retak #retak2`), hati-emas (`#cahaya #emas #emas2 #kilau1 #kilau2`), kalender (`#h1 #h2 #h3`), kunci (`#badan #kilau`), rumah (`#asap1..3 #cahaya #halo`), lilin (`#api #cahaya`), jalan (`#orang1 #orang2 #matahari`), balon (`#tali`; terbang lewat `geser`), tunas (`#batang #d1..3 #jarum`), buku (`#halaman`). Path bergaris bertahap (`retak`, `emas`, `batang`) harus satu path.
- `adegan.json`: `tepat: true` memakai startMs persis pada kata terdekat (tanpa merapat ke awal kalimat); `koreksi: [{startMs, t}]` mengganti ejaan satu kata; `sfxTambah: [{id, dariMs, dur}]` menambah SFX.
Batas uji: bingkai diam dan pengukuran mesin; gerak penuh belum ditonton Romo. Templat tetap berstatus uji.
