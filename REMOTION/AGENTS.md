# Panduan bersama untuk asisten AI

Berlaku untuk Claude Code, Codex, dan Antigravity di proyek ini.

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
