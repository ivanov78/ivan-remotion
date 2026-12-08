# Panduan bersama untuk asisten AI

Berlaku untuk Claude Code, Codex, dan Antigravity di proyek ini.

## Proyek

- Membuat video dengan Remotion (React).
- Sistem: Windows 11, terminal PowerShell, Node.js.
- Proyek ada di `renungan/`. Pratinjau: `npm run dev`. Periksa kode: `npm run lint`.
- Teks, waktu, dan gambar tiap adegan ada di `renungan/src/scenes.tsx`.
- Peralihan adegan: `transisi` (`pudar`, `geser`, `usap`). Gambar goresan tangan: `renungan/src/rough.tsx` (Rough.js).
- Transkrip per kata: `node transkrip.mjs public/nama-video.mp4`.
- Gaya songke: latar krem, huruf Lora dan DM Sans, tanpa nomor halaman. Nama Romo hanya di kartu penutup. Hijau khusus Sabda dan kartu penutup. Jangan menambah teks identitas atau ayat tanpa persetujuan.

## Cara berkomunikasi

- Gunakan bahasa Indonesia yang sederhana.

## Cara bekerja bersama

- Satu tugas dikerjakan satu asisten pada satu waktu.
- Sebelum mulai, baca `CATATAN.md` (jika ada) dan file yang akan diubah.
- Setelah selesai, tambahkan di `CATATAN.md`: tanggal, nama asisten, apa yang diubah, dan apa yang belum selesai.
- Jangan menghapus atau menulis ulang pekerjaan asisten lain tanpa persetujuan pengguna.
