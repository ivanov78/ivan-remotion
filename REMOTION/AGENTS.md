# Panduan bersama untuk asisten AI

> **Alur baku berlaku**: baca bagian "ALUR BAKU" di PRODUCTION-PIPELINE.md. Claude Code mengerjakan semua tahap; Codex dan Antigravity hanya menggambar PNG dan SVG; mode DIRECTED langsung; jangan membuat alur baru; variasi hanya di isi gerak.

Berlaku untuk Claude Code, Codex, dan Antigravity di proyek ini.

Untuk episode baru atau perintah melanjutkan produksi, baca [panduan induk](../AGENTS.md) dan [alur enam tahap](../PRODUCTION-PIPELINE.md). Gunakan entry per episode dan folder privat PROJECTS. Petunjuk scenes.tsx dan transkrip bersama di bawah berlaku untuk pemeliharaan komposisi lama. Uji gaya baru melalui [laboratorium inovasi](../INOVASI/README.md).

## Proyek

- Folder induk `KONTEN/`: alur kerja, struktur folder, dan folder hasil `OUTPUT-REMOTION/` ada di `../.github/copilot-instructions.md`. Baca juga.

- Membuat video dengan Remotion (React).
- Sistem: Windows 11, terminal PowerShell, Node.js.
- Proyek ada di `renungan/`. Pratinjau: `npm run dev`. Periksa kode: `npm run lint`.
- Teks, waktu, dan gambar tiap adegan ada di `renungan/src/scenes.tsx`.
- Peralihan adegan: `transisi` (`pudar`, `geser`, `usap`). Gambar goresan tangan: `renungan/src/rough.tsx` (Rough.js).
- Transkrip per kata: `node transkrip.mjs public/nama-video.mp4`.
- Gaya songke: latar krem, huruf Lora dan DM Sans, tanpa nomor halaman. Nama Romo hanya di kartu penutup. Hijau khusus Sabda dan kartu penutup. Jangan menambah teks identitas atau ayat tanpa persetujuan.
- Tirai penutup dan tulisan tertentu ditambahkan saat pengguna memintanya.
- Dua palet gelap (baca filenya sebelum dipakai): `palet-songke.md` (hitam, merah tenun, emas) dan `palet-lingko.md` (hijau tua, emas padi). Judul Anton, isi DM Sans. Palet Adven sudah dihapus karena pengguna tidak menyukainya.
- Pilih warna video dengan `PALET` di `renungan/src/scenes.tsx` (`krem`, `songke`, `lingko`).
- Tirai penutup dua sisi (contoh: `tirai-penutup.html`): `PENUTUP.tirai` dan `PENUTUP.tulisanTirai`. Menambah 6 detik di akhir. Nyalakan hanya bila diminta.

## Cara berkomunikasi

- Gunakan bahasa Indonesia yang sederhana.

## Cara bekerja bersama

- Satu tugas dikerjakan satu asisten pada satu waktu.
- Sebelum mulai, baca `CATATAN.md` (jika ada) dan file yang akan diubah.
- Setelah selesai, tambahkan di `CATATAN.md`: tanggal, nama asisten, apa yang diubah, dan apa yang belum selesai.
- Jangan menghapus atau menulis ulang pekerjaan asisten lain tanpa persetujuan pengguna.

## Motion Library bersama

- Claude AI, Codex dan Antigravity membaca [panduan kerja](MOTION-GUIDE.md) dan [serah terima](HANDOFF.md) sebelum mengubah animasi. Catat siapa yang memegang setiap berkas dan periksa perubahan lokal.
- Lihat [katalog](COMPONENTS.md) dan [arah visual](ART-DIRECTION.md). Gunakan ekspor dari `renungan/src/motion/index.ts`. Uji perubahan baru secara terpisah dari komposisi produksi.
- Jalankan pemeriksaan ruang lingkup sesuai panduan. Jika perubahan lain muncul, jangan pulihkan otomatis. Penggabungan perubahan pada berkas bersama dikerjakan satu pemilik pada satu waktu.
