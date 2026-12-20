# 4 • Codex — Integrasi dan pratinjau

Sinkronkan caption hook yang disetujui dengan suara dan aksi. Jaga ruang hening. Uji awal, puncak dan akhir tiap teks pada layar kecil. Catat hasil dengan dan tanpa suara serta batas uji di integrasi.md.

Ikuti brief/KREATIF.md bagian 4, brief/arah.json, consultation/keputusan-kreatif.json dan semua keluaran di MULAI.md. Periksa setiap ukuran terpilih.

Baca seluruh hasil tahap 1–3. Pastikan sumber tepercaya sebelum menjalankan kode. Gunakan satu folder versi baru src/produksi/ID/r01 dan public/produksi/ID/r01. Pertahankan public/produksi/ID/narasi.wav. Salin JSON dan aset yang diperlukan, lalu gunakan staticFile untuk media. Jangan mengubah Root.tsx atau scenes.tsx global. Buat entry.tsx lokal dengan registerRoot, komposisi bernama Episode dan durasi dari audio final ditambah jeda penutup yang direncanakan. Gunakan ukuran dan fps proyek.json.

Gunakan motion-check.mjs sebelum pengeditan dengan daftar file persis. Terjemahkan storyboard ke potongan Sequence dan sesuaikan waktu lokal. Pasang komponen pustaka yang benar-benar mendukung tindakan. Pertahankan tatapan dan posisi objek ketika berpindah tangan. Gunakan tipografi sesuai palet, gerak kamera seperlunya dan teks dalam area aman.

AudioMix memutar narasi sekali. Impor salinan audio/duck.json. Pilih musik berdasar emosi, cocokkan transien SFX dengan gambar, dan atur ducking. Untuk video yang sudah memutar narasi gunakan AudioLayer. Periksa kredit dan status sumber. Dengar ulang di sekitar titik edit.

Render ke file baru di out/ID lalu salin secara eksklusif ke preview/preview.mp4. Gunakan fps dan ukuran episode. Sertakan preview/integrasi.md berisi versi kode, komando render, catatan waktu, id aset, gain, lisensi, hasil lint, uji dan batasan. Jika ada kegagalan, simpan percobaan terpisah. Jangan menimpa hasil terdahulu.

Jalankan cek ID lalu serah ID 4. Minta evaluasi Claude berdasarkan video aktual.
