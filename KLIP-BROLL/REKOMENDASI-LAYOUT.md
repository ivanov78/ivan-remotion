# Tiga layout untuk potret “Binusian”

Kanvas 1080 × 1920 px, 30 fps, durasi 5 detik (frame 0–149). Satu-satunya teks di layar adalah **Binusian**. Koordinat dihitung dari kiri atas kanvas. Semua kotak teks, termasuk selama gerak masuk, berada di area aman x 120–780 dan y 290–1248. Kepala berada sekitar y 110–330.

Gunakan `public/foto/binusian-pro-v2.png` sebagai foto penuh. Saat memakai `public/foto/binusian-potongan-v2.png`, letakkan kedua gambar pada (0, 0) dengan ukuran yang sama. Warna berikut diambil dari piksel foto v2.

## 1. Judul lebar di depan blazer

“Binusian” terbaca dalam sekali pandang di bagian bawah blazer, di bawah tangan yang memegang kerah. Huruf krem mengulang warna celana, sementara alas marun menyambungkan bagian kata yang melintasi daun, blazer, dan dasi.

- **Tipografi.** Bahnschrift Regular, 96 px, warna krem `#F7EDE8`. Kotak teks x 146, y 850, lebar 400 px, tinggi 110 px. Rata kiri, satu baris, jarak huruf normal.
- **Lapisan dari bawah.** Foto penuh, bidang marun `#542F49` dengan opasitas 94% di (128, 841) berukuran 420 × 122 px, lalu judul. Sisi kiri bidang dan judul berjarak 18 px.
- **Gerak.** Frame 0–11, bidang terbuka dari kiri ke kanan. Frame 6–21, teks muncul sambil naik 12 px ke posisi akhir. Frame 22–149, foto dan judul diam agar ekspresi dan tulisan bisa dilihat bersama.

## 2. Ujung kata di belakang celana

Judul muncul dari sisi taman, setinggi paha. Tepi kiri celana menyembunyikan sedikit ujung huruf **n** terakhir, sehingga kata terasa berada di ruang yang sama dengan orangnya. Pada ketinggian ini, siluet mulai sekitar x 360–362.

- **Tipografi.** Georgia Bold, 50 px, krem `#F7EDE8`. Kotak teks x 136, y 1110, lebar 240 px, tinggi 62 px, rata kiri. Lebar kata sekitar 231 px sehingga ujungnya mencapai x 367.
- **Lapisan dari bawah.** Foto penuh, gradasi marun `#542F49` di belakang kata (opasitas 78% di tengah dan memudar ke tepi), judul, lalu potongan orang. Potongan menutupi teks tepat mengikuti kontur celana.
- **Gerak.** Frame 0–14, gradasi dan kata muncul di x 126 sehingga kata sempat terbaca utuh. Frame 15–34, kata bergeser 10 px ke kanan, lalu ujung huruf masuk ke belakang celana. Frame 35–149, tahan seluruh lapisan.

## 3. Judul vertikal di sisi taman

Kata diputar utuh dan dibaca dari bawah ke atas sepanjang sisi kiri foto. Garis tegak tulisan mengikuti pose berdiri dan menyisakan blazer, dasi, serta tangan sebagai pusat perhatian.

- **Tipografi.** Georgia Italic, 74 px, krem `#F7EDE8`. Buat kotak satu baris 324 × 92 px, pusatkan teks, lalu putar −90° terhadap pusat (190, 795). Sesudah diputar, kotaknya berada di x 144–236 dan y 633–957.
- **Lapisan dari bawah.** Foto penuh, bidang hijau daun `#5E7B4B` di (134, 616) berukuran 112 × 358 px, lapisan marun `#542F49` beropasitas 55% pada bidang untuk menggelapkannya, lalu judul. Bentuk daun tetap terlihat di sekeliling bidang.
- **Gerak.** Frame 0–17, bidang terbuka dari bawah ke atas. Frame 10–29, tulisan muncul dengan arah baca yang sama melalui masker, sementara posisi huruf tetap. Frame 30–149, tahan tampilan akhir.

## Rekomendasi utama

**Pilih layout 1.** Huruf 96 px memberi keterbacaan terbaik saat foto dilihat di layar ponsel. Bidang marun menjaga kontras sepanjang kata, dan posisinya cukup rendah sehingga wajah, simpul dasi, dan gestur tangan tetap terlihat.
