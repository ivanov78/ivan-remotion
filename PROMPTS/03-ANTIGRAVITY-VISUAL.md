# 3 • Gambar dari Codex dan Antigravity, manifest oleh Claude Code

Pelaksana: Claude Code. Alur baku ada di PRODUCTION-PIPELINE.md bagian ALUR BAKU. Jangan merancang alur baru; variasi hanya di isi gerak.

Codex hanya membuat PNG dan Antigravity hanya SVG sesuai handoff/GAMBAR-CODEX-ANTIGRAVITY.md. Bagian di bawah dikerjakan Claude Code setelah gambar tiba.

Untuk setiap caption, periksa ruang aman dengan teks terpanjang dan perubahan cahaya per rasio. Dokumentasikan posisi dan kontras di visual.md. Pisahkan teks dari ilustrasi agar dapat dianimasikan.

Ikuti brief/KREATIF.md bagian 3, brief/arah.json, consultation/keputusan-kreatif.json dan semua keluaran di MULAI.md. Periksa setiap ukuran terpilih.

Baca brief, storyboard dan catatan tahap 2. Gunakan REMOTION/ART-DIRECTION.md, KARAKTER.md, COMPONENTS.md dan MOTION-V2.md. Prioritaskan pembuka, momen perubahan dan penutup.

Salin dan petakan gambar yang tiba ke assets/ (PNG ke kartun/, SVG ke svg/). Bila nomor PNG berbeda dari storyboard, petakan di visual.md; jangan minta ulang bila bisa dipakai. Gunakan ID karakter tetap, sudut, busana dan skala yang konsisten. Pisahkan bidang latar, wajah, mata, anggota tubuh dan properti. Tuliskan pusat rotasi dan viewBox SVG. Gunakan gambar tanpa skrip aktif. Periksa lisensi dan akses sumber. Untuk B-roll yang belum tersedia, usulkan visual orisinal yang benar-benar dapat dibuat.

Tinjau gambar pada ukuran ponsel. Siapkan 5 gambar hijau 1080x1920 (#00B140 = RGB 0,177,64) di OUTPUT-REMOTION/flow-NAMA/ beserta prompt-flow.txt, dan tampilkan prompt Flow utuh di chat. Setelah Romo membuat klip, salin ke kartun/sekali/NN.mp4 (NN = nomor adegan).

Tulis assets/visual.md berisi keputusan artistik per adegan, file acuan, titik gerak, ukuran, ruang teks, sumber cahaya, urutan kedalaman, waktu kontak objek untuk SFX, batas dan solusi cadangan. Buat assets/manifest.json dengan bentuk berikut.

```json
{"assets":[{"id":"kunci-01","file":"assets/kunci-01.svg","source":"Ilustrasi orisinal untuk episode ini","license":"Aset internal proyek","scenes":["s01"]}]}
```

Isi sumber dan status izin faktual. Untuk komponen yang sudah ada, hilangkan file dan isi source dengan jalur serta ID pustaka. Untuk aset eksternal sertakan pencipta, URL, bukti penggunaan, atribusi dan batasan. Jangan menggunakan placeholder sebagai bukti. Jalankan cek ID lalu serah ID 3. Catat pelaksana: pelaksana.mjs ID 3 "Claude Code (Codex PNG; Antigravity SVG)".
