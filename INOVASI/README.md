# Laboratorium inovasi

[Kisah Visual](KISAH-VISUAL/README.md) • koleksi referensi untuk story, renungan dan konten naratif. Panggil dengan “Gunakan referensi Kisah Visual”.

[SVG lokal dan Unlimited-SVG](SVG-LOKAL.md) • importir lapisan statis, arahan sutradara dan uji A/B Rosa. Eksperimen lokal, belum menjadi standar.

Alur baku produksi ada di PRODUCTION-PIPELINE.md bagian ALUR BAKU. "Menarik" berarti variasi di isi gerak (transisi bertema cerita, gerak SVG, efek kata, kamera menembus benda, klip Flow) di dalam brand yang sama, bukan alur baru. Variasi yang berhasil ditambah ke Episode.tsx templat yang dipakai dan dicatat di REMOTION/CATATAN.md; uji lab hanya untuk gagasan yang menyentuh pustaka bersama.

Untuk mencoba motion, gaya visual, instrumen, teknik editing, teknik kamera, B-roll atau alat AI baru, katakan **“Uji [gagasan] pada cuplikan [nama atau waktu]. Bandingkan dengan versi stabil.”**

1. Jalankan dari KONTEN satu kali untuk setiap percobaan.

       node REMOTION/renungan/pipeline.mjs coba "cahaya dari balik songke"

2. Buka folder lab yang baru. baseline.json merekam konfigurasi stabil, hasil.md berisi formulir uji. Gunakan kode terpisah di REMOTION/renungan/src/experiments/ID dan entry.tsx lokal. Jangan mengubah Root, palet, preset atau library lama. Jika butuh dependensi baru, gunakan proyek eksperimen terisolasi agar package-lock produksi tetap utuh.
3. Claude Code mengerjakan percobaan dari awal sampai akhir: menyebut momen, tujuan dan risiko editorial, membuat dua versi dari cuplikan 6–12 detik dengan audio, durasi, teks dan resolusi sama, lalu mengukur waktu render, keterbacaan, konsistensi gerak, sinkronisasi serta risiko kompatibilitas. Bila percobaan butuh gambar baru, Codex hanya membuat PNG dan Antigravity hanya SVG lewat blok di handoff, seperti alur baku. Untuk inovasi audio samakan kenyaringan. Simpan A, B dan ulasan di folder lab. Gunakan aset yang dapat dipakai dan catat izin.
4. Jika pengguna meminta tren terkini atau kemampuan suatu versi perangkat lunak, teliti sumber resmi saat itu. Catat tautan, versi dan tanggal. Jangan menganggap versi terbaru selalu cocok untuk renungan. Pelajari prinsip gerak, hindari menyalin karya orang lain.
5. Pilih salah satu keputusan. **Eksperimen** tetap di lab. **Pilihan episode** digunakan secara eksplisit pada satu revisi tanpa mengubah standar. **Stabil** tersedia untuk proyek baru setelah lolos pembandingan dan disetujui sebagai standar. Gagasan yang tidak membantu disimpan dengan alasan penolakan.
6. Untuk rilis stabil, buat ekspor baru berversi, misalnya src/motion/v3/index.ts. Simpan salinan konfigurasi lama dengan nama versi unik, perbarui versi dan daftar pustaka di stabil.json, masukkan folder pendukung ke rujukan, dokumentasikan gaya serta contoh impor di REMOTION/COMPONENTS.md dan tambahkan catatan di CATATAN.md. Jangan menghapus ID lama. Ubah standar hanya jika perubahan bawaan memang diminta. Uji proyek baru dengan --siapkan --uji lalu verifikasi episode lama dengan lanjut ID.
7. Jika terjadi regresi, arahkan konfigurasi proyek baru ke versi stabil sebelumnya melalui rilis baru. Pertahankan ekspor yang masih dipakai. Proyek lama memiliki brief sendiri dan hash sumber. Untuk adopsi pada episode lama, gunakan --baru dengan jalur audio asli, lalu bandingkan hasilnya.

Contoh keputusan untuk efek cahaya pada kata “terbukalah” dapat berupa “Pilih B untuk adegan pintu saja. A tetap dipakai ketika ada teks di bidang terang.” Penilaian ini hanya contoh.
