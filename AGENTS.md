# KONTEN • Produksi renungan

> **Alur baku berlaku**: baca bagian "ALUR BAKU" di PRODUCTION-PIPELINE.md. Claude Code mengerjakan semua tahap; Codex dan Antigravity hanya menggambar PNG dan SVG; mode DIRECTED langsung; jangan membuat alur baru; variasi hanya di isi gerak.

Mode teks mengikuti arahan Romo per episode. Bila Romo menyebut mode teks, gunakan pembungkus pipeline/teks.mjs. Tanpa arahan teks, pakai caption biasa seperti episode terakhir. Hormati NONE.

Sesudah tiap tahap, tampilkan di chat tahap selesai, pelaksana sebenarnya, hasil, batas uji, dan langkah berikut. Prompt yang harus Romo salin (gambar untuk Codex dan Antigravity, prompt Flow) ditampilkan utuh dalam blok kode. Bila terhambat, laporkan hambatan tanpa mengklaim selesai. Jangan mengirim otomatis.

Terjemahkan arahan singkat Romo ke opsi PRODUCTION-PIPELINE.md dan jalankan mode DIRECTED. Claude Code mengerjakan tahap 1, 1B dan 2 sampai selesai, lalu menulis handoff/GAMBAR-CODEX-ANTIGRAVITY.md. Codex hanya membuat PNG dan Antigravity hanya SVG. CONSULT dan tiga konsep hanya bila Romo memintanya. Jangan kirim prompt ke layanan luar tanpa arahan.

Untuk pembuatan video, baca .github/copilot-instructions.md, REMOTION/AGENTS.md, REMOTION/HANDOFF.md dan entri terakhir REMOTION/CATATAN.md. Pertahankan pekerjaan yang ada. Untuk episode baru gunakan [Production Pipeline](PRODUCTION-PIPELINE.md). Komposisi lama tetap memakai alur masing-masing.

- “Mulai renungan baru” berarti jalankan tahap 1 pada rekaman yang diberikan atau PROJECTS/MASUK. Dari KONTEN jalankan node REMOTION/renungan/pipeline.mjs mulai. Baca [Master Prompt](MASTER-PROMPT.md). Saat ada jalur eksplisit gunakan jalur itu. Selesaikan juga tinjauan editorial tahap audio.
- “Lanjutkan renungan aktif” berarti jalankan node REMOTION/renungan/pipeline.mjs lanjut dengan ID jika perlu. Baca PROJECTS/ID/MULAI.md, brief/MASTER-PROMPT.md, brief/QUALITY-STANDARD.md dan prompt tahap yang ditampilkan. Claude Code menjalankan tahap yang aktif. Jangan mulai episode baru ketika diminta melanjutkan.
- “Uji gaya baru” berarti gunakan INOVASI/README.md. Uji A/B terpisah. Jangan menaikkan versi proyek aktif secara otomatis.
- Claude Code memegang semua tahap kecuali gambar. Akhiri dengan cek dan serah setelah hasil nyata tersedia. Jangan memalsukan pemeriksaan atau identitas AI lain. Jangan mengirim bahan ke layanan lain atau menerbitkan tanpa arahan.
- Dua templat editing baku (terkunci, pilih satu per episode). (1) "Lukisan Hidup" (gambar diam bergaya lukisan dengan lapisan gerak, caption, SFX lembut): untuk episode bergambar jalankan node REMOTION/renungan/lukisan-hidup.mjs ID --render. Aturan dan setelan di REMOTION/renungan/src/templat/lukisan-hidup/README.md. Jangan menaikkan level SFX.
- (2) "Coret Lincah" (stickman Ceko, benda cerita SVG, teks kinetik, SFX lembut; tanpa gambar lukisan per adegan): node REMOTION/renungan/coret-lincah.mjs ID --render. Aturan dan setelan di REMOTION/renungan/src/templat/coret-lincah/README.md. Jangan menaikkan level SFX. Episode bergambar lukisan pakai Lukisan Hidup, selain itu Coret Lincah; bila ragu, tanya pengguna sekali.
- (3) Templat baru, masih uji, belum terkunci: "Tokoh Hidup" (tokoh kartun PNG transparan tanpa latar bergambar, animasi halus): node REMOTION/renungan/tokoh-hidup.mjs ID --render. Dokumen di REMOTION/renungan/src/templat/tokoh-hidup/README.md. Jangan menawarkannya sebagai baku sebelum Romo menyetujui hasil.
- (4) Templat baku keempat, disetujui Romo 2026-12-23: "Talking Head Kartu" (Romo tetap besar penuh layar, bergantian dengan kartu carousel buatan kode dan ilustrasi PNG/SVG, caption Impact kotak kuning, SFX lembut). Untuk video sumber Romo bicara ke kamera. Aturan dan langkah di REMOTION/renungan/src/templat/talking-head-kartu/README.md; kode rujukan tersimpan di src/templat/talking-head-kartu/rujukan-fp-r01. Jangan membuat alur baru; variasi hanya di isi kartu dan ilustrasi.
- Karakter Pelita (episode Lilin yang takut habis, kode src/lilin-pelita dan src/stickman) terkunci sebagai Pelita baku: aturan dan sidik berkas di REMOTION/PELITA.md bagian 8. Jangan mengubah palet atau proporsi tanpa keputusan Romo.
- Kode aplikasi hanya di REMOTION/renungan. Perintah npm dijalankan di sana. Jangan menimpa transkrip bersama, Root.tsx, scenes.tsx, aset, prompt episode, berkas final atau perubahan lokal sebelumnya.
