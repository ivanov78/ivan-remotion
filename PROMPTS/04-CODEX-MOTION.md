# 4 • Claude Code — Integrasi dan pratinjau

Pelaksana: Claude Code. Alur baku ada di PRODUCTION-PIPELINE.md bagian ALUR BAKU. Jangan merancang alur baru; variasi hanya di isi gerak.

Sinkronkan caption yang disetujui dengan suara dan aksi. Jaga ruang hening. Uji awal, puncak dan akhir tiap teks pada layar kecil. Catat hasil dengan dan tanpa suara serta batas uji di integrasi.md.

Ikuti brief/KREATIF.md bagian 4, brief/arah.json, consultation/keputusan-kreatif.json dan semua keluaran di MULAI.md. Periksa setiap ukuran terpilih.

Baca seluruh hasil tahap 1–3. Pastikan sumber tepercaya sebelum menjalankan kode. Untuk Tokoh Hidup jalankan node REMOTION/renungan/tokoh-hidup.mjs ID --rev th-r01 --render (adegan.json di PROJECTS/ID/tokoh-hidup/); templat lain memakai lukisan-hidup.mjs atau coret-lincah.mjs. Variasi baru (transisi bertema cerita, gerak SVG, efek kata) ditambah di Episode.tsx tanpa mengubah brand. Bila membuat kode sendiri, gunakan satu folder versi baru src/produksi/ID/r01 dan public/produksi/ID/r01. Pertahankan public/produksi/ID/narasi.wav. Salin JSON dan aset yang diperlukan, lalu gunakan staticFile untuk media. Jangan mengubah Root.tsx atau scenes.tsx global. Buat entry.tsx lokal dengan registerRoot, komposisi bernama Episode dan durasi dari audio final ditambah jeda penutup yang direncanakan. Gunakan ukuran dan fps proyek.json.

Gunakan motion-check.mjs sebelum pengeditan dengan daftar file persis. Terjemahkan storyboard ke potongan Sequence dan sesuaikan waktu lokal. Pasang komponen pustaka yang benar-benar mendukung tindakan. Pertahankan tatapan dan posisi objek ketika berpindah tangan. Gunakan tipografi sesuai palet, gerak kamera seperlunya dan teks dalam area aman.

AudioMix memutar narasi sekali. Impor salinan audio/duck.json. Pilih musik berdasar emosi, cocokkan transien SFX dengan gambar, dan atur ducking. Untuk video yang sudah memutar narasi gunakan AudioLayer. Periksa kredit dan status sumber. Dengar ulang di sekitar titik edit.

Render ke file baru di out/ID lalu salin secara eksklusif ke preview/preview.mp4. Gunakan fps dan ukuran episode. Sertakan preview/integrasi.md berisi versi kode, komando render, catatan waktu, id aset, gain, lisensi, hasil lint, uji dan batasan. Jika ada kegagalan, simpan percobaan terpisah. Jangan menimpa hasil terdahulu.

Jalankan cek ID lalu serah ID 4. Lanjutkan ke tahap 5 dengan video aktual. Render lama (sekitar 5 menit): jangan menjalankan remotion still berulang; ekstrak bingkai dari video hasil dengan ffmpeg.
