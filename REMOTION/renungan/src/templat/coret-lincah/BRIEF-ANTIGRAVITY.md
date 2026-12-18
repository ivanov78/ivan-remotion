# Brief Antigravity • templat "Coret Lincah" (stickman lincah + teks kinetik)

Claude membuat kode templat (gerak, teks kinetik, SFX, render). Antigravity membuat semua **gambar dan motion graphics** yang tidak bisa dibuat dari kode. Semua orisinal, jangan meniru akun atau karakter orang lain.

Simpan di `REMOTION/renungan/public/coret-lincah/` (satu folder baku, dipakai semua episode) dan catat di `public/coret-lincah/manifest.json`:
`{"assets":[{"id":"...","file":"...","pivot":[x,y],"source":"Ilustrasi orisinal ...","license":"Aset internal proyek"}]}`

## 1. Lembar rupa Ceko (tokoh utama, stickman baru)
Ciri tetap: kepala bulat putih krem BESAR (sekitar sepertiga tinggi badan), tubuh dan anggota badan garis tinta tebal bersudut bulat, sendi bulat, sarung tangan bulat putih, sepatu bulat kuning, syal jingga dengan dua ekor, jambul tiga helai. Mata putih besar berpupil, alis tegas, mulut ekspresif. Garis tegas, warna datar, tanpa gradasi, tanpa teks.
Berikan:
- `ceko-lembar.png`: 9 pose (idle, jalan, lari, gembira, tunjuk, sedih, kaget, pikir, lompat) dan 7 wajah (netral, senang, sedih, kaget, marah, bingung, lega). Latar polos.
- Potongan terpisah SVG transparan supaya bisa dianimasikan: `ceko-kepala.svg`, `ceko-mata.svg`, `ceko-alis.svg`, `ceko-mulut-*.svg` (7), `ceko-tangan.svg`, `ceko-sepatu.svg`, `ceko-syal.svg`, `ceko-jambul.svg`, `ceko-badan.svg`. Tulis viewBox dan titik putar (pivot) tiap potongan di manifest.
- Sudah ada versi kode di `src/templat/coret-lincah/Ceko.tsx` sebagai acuan proporsi. Perbaiki rupanya bila perlu dan sebut perubahan.

## 2. Latar vertikal 1080x1920 (8 buah)
Datar, berani, berwarna, satu tema suasana tiap latar: `latar-senang`, `latar-sedih`, `latar-tanya`, `latar-kaget`, `latar-netral`, `latar-lega`, `latar-malam`, `latar-pagi`. Sepertiga bawah kosong untuk lantai tempat Ceko berdiri (tulis garis lantai y di manifest). Seperempat atas bersih untuk teks besar. Tanpa tokoh, tanpa teks.

## 3. Benda cerita SVG transparan (WAJIB, prioritas utama)
Cerita renungan harus tergambar lewat benda, bukan panggung kosong. Satu berkas per benda, gaya sama dengan Ceko (garis tinta #17141f tebal, warna datar, tanpa teks), titik putar di manifest. Beri tiga keadaan bila relevan.
- `bunga-kuncup.svg`, `bunga-mekar.svg` (bunga kecil kuning di batang hijau), `bunga-layu.svg`
- `celah-beton.svg` (lantai beton abu retak, bunga bisa tumbuh dari celah), `rumput.svg`, `tanah-subur.svg`
- `benih-berbulu.svg` (benih dandelion), `angin-garis.svg` (aliran angin)
- `dinding-sempit-kiri.svg`, `dinding-sempit-kanan.svg` (dinding bata menghimpit)
- `penyiram.svg` (kaleng penyiram), `tetes-air.svg`, `pot.svg`, `akar.svg`
- `matahari.svg`, `awan.svg`, `kota-siluet.svg` (gedung berjendela kuning), `lampu.svg`, `hati.svg`, `tanda-tanya.svg`, `tanda-seru.svg`, `sinar-cahaya.svg`
- `pintu.svg`, `kursi.svg`, `ponsel.svg`, `jam.svg`, `surat.svg`

## 3B. Kartu karusel (6 buah)
Kartu bingkai tegak 600x760 bergaya sama, sudut membulat, tepi tinta tebal, bayangan datar, bagian tengah kosong untuk benda: `kartu-krem`, `kartu-kuning`, `kartu-hijau`, `kartu-biru`, `kartu-jingga`, `kartu-merah`. Tambahkan `karusel-titik.svg` (indikator halaman, 3 sampai 6 titik, titik aktif besar). Kode menggeser kartu dari kanan dan menaruh benda di tengahnya.

## 4. Motion graphics (lapisan di atas gambar)
SVG berlapis terpisah atau urutan PNG transparan 1080x1920, 30 fps, tanpa skrip aktif:
- garis kecepatan (arah kiri ke kanan, dan memusat)
- ledakan hantaman (starburst) 12 bingkai
- konfeti dan kilau
- kepulan debu saat mendarat
- sapuan peralihan (blok warna menyapu layar) tiga warna
- coretan kuas penekanan di bawah kata (garis bergelombang)
Tiap motion graphic cukup 0,3 sampai 1,2 detik, bisa diulang tanpa sambungan terlihat.

## Aturan
- Format keluaran: SVG bila bisa, selain itu PNG transparan. Tanpa teks tertanam.
- Periksa tampilan pada layar ponsel. Kontras garis tinta terhadap semua latar harus terbaca.
- Isi sumber dan lisensi faktual di manifest. Tidak ada placeholder sebagai bukti.
- Jangan mengubah Root.tsx, scenes.tsx, aset episode lain, atau templat Lukisan Hidup.
- Setelah selesai, laporkan daftar berkas, apa yang diuji, dan kekurangannya. Jangan mengirim ke layanan luar atau menerbitkan.
