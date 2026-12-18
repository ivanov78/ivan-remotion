# KONTEN • Produksi renungan

Jika pengguna memilih mode teks saat mulai, gunakan pembungkus pipeline/teks.mjs sesuai PRODUCTION-PIPELINE.md. Tanpa arahan teks, tawarkan KINETIC selektif saat konsultasi. Hormati NONE dan persetujuan per episode.

Sesudah serah atau pilih, tampilkan di chat tahap selesai, pelaksana sebenarnya, hasil, batas uji, giliran berikut dan blok prompt siap salin dari laporan. Sesudah menyusun tiga konsep, jalankan dashboard ID dan tunggu pilihan. Bila terhambat, laporkan hambatan tanpa mengklaim selesai. Jangan mengirim otomatis.

Sebelum mulai terjemahkan permintaan gaya dan ukuran ke opsi PRODUCTION-PIPELINE.md. Ikuti KREATIF.md. Sesudah serah 1 langsung kerjakan konsultasi 1B dengan prompt lokal yang terisi. Dalam CONSULT tunggu keputusan pengguna lalu catat lewat pilih ID sebelum menyerahkan ke Claude. Jika lanjut menampilkan 1B, tetap bersama Codex. Jangan kirim prompt ke layanan luar tanpa arahan.

Untuk pembuatan video, baca .github/copilot-instructions.md, REMOTION/AGENTS.md, REMOTION/HANDOFF.md dan entri terakhir REMOTION/CATATAN.md. Pertahankan pekerjaan yang ada. Untuk episode baru gunakan [Production Pipeline](PRODUCTION-PIPELINE.md). Komposisi lama tetap memakai alur masing-masing.

- “Mulai renungan baru” berarti jalankan tahap 1 pada rekaman yang diberikan atau PROJECTS/MASUK. Dari KONTEN jalankan node REMOTION/renungan/pipeline.mjs mulai. Baca [Master Prompt](MASTER-PROMPT.md) dan prompt 01. Saat ada jalur eksplisit gunakan jalur itu. Selesaikan juga tinjauan editorial tahap audio.
- “Lanjutkan renungan aktif” berarti jalankan node REMOTION/renungan/pipeline.mjs lanjut dengan ID jika perlu. Baca PROJECTS/ID/MULAI.md, brief/MASTER-PROMPT.md, brief/QUALITY-STANDARD.md dan prompt tahap yang ditampilkan. Cocokkan peran dengan permintaan. Jangan mulai episode baru ketika diminta melanjutkan.
- “Uji gaya baru” berarti gunakan INOVASI/README.md. Uji A/B terpisah. Jangan menaikkan versi proyek aktif secara otomatis.
- Satu pemilik per tahap. Akhiri dengan cek dan serah setelah hasil nyata tersedia. Jangan memalsukan pemeriksaan atau identitas AI lain. Jangan mengirim bahan ke layanan lain atau menerbitkan tanpa arahan.
- Dua templat editing baku (terkunci, pilih satu per episode). (1) "Lukisan Hidup" (gambar diam bergaya lukisan dengan lapisan gerak, caption, SFX lembut): untuk episode bergambar jalankan node REMOTION/renungan/lukisan-hidup.mjs ID --render. Aturan dan setelan di REMOTION/renungan/src/templat/lukisan-hidup/README.md. Jangan menaikkan level SFX.
- (2) "Coret Lincah" (stickman Ceko, benda cerita SVG, teks kinetik, SFX lembut; tanpa gambar lukisan per adegan): node REMOTION/renungan/coret-lincah.mjs ID --render. Aturan dan setelan di REMOTION/renungan/src/templat/coret-lincah/README.md. Jangan menaikkan level SFX. Episode bergambar lukisan pakai Lukisan Hidup, selain itu Coret Lincah; bila ragu, tanya pengguna sekali.
- (3) Templat baru, masih uji, belum terkunci: "Tokoh Hidup" (tokoh kartun PNG transparan tanpa latar bergambar, animasi halus): node REMOTION/renungan/tokoh-hidup.mjs ID --render. Dokumen di REMOTION/renungan/src/templat/tokoh-hidup/README.md. Jangan menawarkannya sebagai baku sebelum Romo menyetujui hasil.
- Karakter Pelita (episode Lilin yang takut habis, kode src/lilin-pelita dan src/stickman) terkunci sebagai Pelita baku: aturan dan sidik berkas di REMOTION/PELITA.md bagian 8. Jangan mengubah palet atau proporsi tanpa keputusan Romo.
- Kode aplikasi hanya di REMOTION/renungan. Perintah npm dijalankan di sana. Jangan menimpa transkrip bersama, Root.tsx, scenes.tsx, aset, prompt episode, berkas final atau perubahan lokal sebelumnya.
