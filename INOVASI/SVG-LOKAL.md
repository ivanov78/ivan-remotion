# Dari ilustrasi ke adegan

Per 15 Desember 2026, [Unlimited-SVG dari Baidu](https://github.com/baidu/Unlimited-SVG) adalah kandidat sumber aset. [Bobot model](https://huggingface.co/baidu/Unlimited-SVG) dan kode berlisensi MIT. Contoh inferensi resmi memakai Linux dan GPU BF16. Di Windows dengan GTX 1050 4 GB gunakan keluaran SVG yang sudah tersedia dan berizin. Jangan jalankan model atau unggah karya pengguna otomatis. Lisensi alat tidak menentukan hak ilustrasi.

## Mulai dari satu perubahan batin

1. Ambil satu kutipan dan waktu dari transkrip. Nyatakan tindakan sebelum dan sesudahnya. Tentukan apa yang perlu dibaca tanpa suara. Contoh “agar hidup seseorang menjadi sedikit lebih terang” memindahkan perhatian dari api ke orang yang menerima.
2. Claude merancang dua alternatif dengan satu tujuan. Untuk kedekatan pilih kamera sejajar mata, untuk tindakan tangan pilih detail dari atas. Gambar ulang sisi yang belum ada bila sudut baru memperlihatkan bagian tersembunyi. Pertahankan ciri tokoh, busana, arah tatapan dan sisi datang cahaya.
3. Antigravity menyiapkan SVG statis terpisah per bidang. Catat nama, sumber, izin, alat dan revisi, viewBox, titik kontak, urutan kedalaman, ID unik, bagian yang boleh bergerak. Pisahkan latar, benda, jari, tubuh dan cahaya. Periksa latar putih akibat konversi transparansi. SVG hasil tracing memerlukan pemeriksaan anatomi, pemisahan dan rig manual.
4. Codex menjalankan perintah di bawah dari REMOTION/renungan setelah membuat lab sesuai README. Ganti ID dan nama berkas. Gunakan folder eksperimen baru. Importir membaca sesuai urutan argumen, menghasilkan pohon elemen, hash dan statistik. Tidak menimpa keluaran. Gunakan svg-parser 2.1.0 dari instalasi lokal, tanpa paket tambahan.

       node pipeline/svg-lokal.mjs src/experiments/ID/assets.json ilustrasi.svg meja.svg

   Profil ini menerima geometri, grup, gradien dan referensi lokal terbatas. Ekspor path sederhana dengan viewBox. Pisahkan aset di atas 2 MB, 6000 elemen atau kedalaman 64. Tolak skrip, CSS tertanam, gambar tertaut, ID bentrok dan atribut di luar daftar. Periksa asal berkas sebelum memprosesnya. Jangan memasukkan XML mentah ke halaman. Periksa rasio dan koordinat sebelum memakai contoh yang berbasis 1080 × 1920.

5. Pakai entry.tsx di src/experiments/unlimited-svg-d5509d92 sebagai referensi. Sesuaikan posisi dengan pivot tiap aset. Atur satu isyarat pada satu waktu, misalnya nyala, lalu respons wajah. Uji kontinuitas bayangan dan jeda. Bandingkan dengan versi stabil pada waktu dan audio yang sama. Catat jika tanpa model Baidu. Untuk mengukur model secara khusus, gunakan gambar acuan berizin yang sama, ganti hanya aset, pertahankan kamera, cahaya dan akting.

## Prompt siap salin untuk konsultasi

> Baca narasi dan peta emosi episode ini. Pilih satu perubahan batin yang dapat diperlihatkan dalam 6–12 detik. Kutip kata pemicu dan waktunya. Jelaskan siapa yang berubah, satu tindakan kecil yang terlihat, ukuran shot, sudut kamera, arah tatapan, sumber cahaya, perubahan bayangan dan momen kamera harus diam. Tentukan aset yang dapat dipakai kembali, lapisan yang harus dibuat, risiko bagi makna renungan dan alternatif ringan. Jika SVG baru tidak membantu, pertahankan ilustrasi semula. Jangan mengunggah bahan atau mengubah standar. Berikan satu pertanyaan evaluasi tanpa suara.
