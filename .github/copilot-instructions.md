# Petunjuk Kerja: Folder KONTEN (Foto, Video, Animasi)

> **Alur baku berlaku**: baca bagian "ALUR BAKU" di PRODUCTION-PIPELINE.md. Claude Code mengerjakan semua tahap; Codex dan Antigravity hanya menggambar PNG dan SVG; mode DIRECTED langsung; jangan membuat alur baru; variasi hanya di isi gerak.

Berkas ini dibaca agen di VS Code sebelum bekerja. Letaknya: `KONTEN/.github/copilot-instructions.md`.

Bahasa kerja: **Indonesia**. Jawaban singkat, jelas, langsung ke inti.

Untuk episode baru dan lanjutan, ikuti [AGENTS.md](../AGENTS.md) dan [pipeline enam tahap](../PRODUCTION-PIPELINE.md). Baca juga REMOTION/AGENTS.md, HANDOFF.md dan entri terakhir CATATAN.md di REMOTION. Petunjuk render langsung, transkrip bersama dan contoh perintah lama di bawah hanya untuk pemeliharaan komposisi lama.

---

## 1. Susunan folder

```
KONTEN/
├─ .git/                        repo Git (di folder induk ini)
├─ .github/
│  └─ copilot-instructions.md   (berkas ini)
├─ REMOTION/                    kode dan aset
│  ├─ AGENTS.md, CLAUDE.md      aturan gaya untuk asisten AI
│  ├─ CATATAN.md                catatan kerja antar asisten
│  ├─ palet-songke.md, palet-lingko.md, tirai-penutup.html
│  ├─ *.mp4                     video lepas / bahan lama
│  └─ renungan/                 proyek Remotion
│     ├─ public/                foto, font, audio, klip, kartun/
│     ├─ src/                   Root.tsx, Renungan.tsx, scenes.tsx, theme.ts, palet.ts
│     ├─ out/                   render percobaan (diabaikan Git)
│     └─ transkrip.mjs          transkrip per kata
├─ OUTPUT-REMOTION/             hasil render yang sudah jadi (MP4)
├─ PROJECTS/                    masukan dan ruang kerja per episode
├─ PROMPTS/                     enam tahap produksi
└─ INOVASI/                     eksperimen terpisah
```

Aturan:
- Kode hanya di dalam `REMOTION/renungan/`.
- Semua perintah npm dijalankan dari `REMOTION/renungan/`.

---

## 2. Peran tiap alat

| Alat | Tugas | Sifat |
|---|---|---|
| **GIMP** | Olah foto: retouch, potong, ubah ukuran | Aplikasi terpisah |
| **Shotcut / Kdenlive** | Potong dan susun video | Aplikasi terpisah |
| **Remotion** | Animasi teks dan motion graphic, diekspor ke MP4 | Kode di `REMOTION/renungan/` |
| **FFmpeg** | Potong, gabung, konversi, ubah ukuran lewat perintah | Terminal |

Alur berkas:

1. Foto selesai di GIMP, diekspor (PNG/JPG) ke `REMOTION/renungan/public/`.
2. Animasi dibuat di Remotion dan diuji dengan render ke `renungan/out/`.
3. Versi yang sudah jadi dirender atau disalin ke `OUTPUT-REMOTION/`.
4. Dari `OUTPUT-REMOTION/`, hasil diimpor ke Shotcut/Kdenlive untuk digabung dengan video utama.

Penamaan hasil di `OUTPUT-REMOTION/`: huruf kecil, pakai tanda hubung, diawali judul video, contoh `jaga-rahasia-songke.mp4`.

---

## 3. Aturan untuk Remotion

- Ukuran baku: **1080×1920** (Reels/Story/Shorts), **30 fps**. Untuk video lebar pakai 1920×1080.
- Komposisi didaftarkan di `src/Root.tsx` (sekarang: `Renungan` dan `RenunganKartun`). Teks, waktu, dan gambar tiap adegan ada di `src/scenes.tsx`.
- Aset dipanggil dengan `staticFile("nama-berkas")`. Jangan memakai alamat berkas absolut.
- Animasi memakai `useCurrentFrame()`, `interpolate()`, dan `spring()`. Jangan memakai `setTimeout` atau CSS transition untuk gerak utama.
- Font dimuat lewat `@remotion/google-fonts` atau `@font-face` dari `public/`.
- Warna dan font dipusatkan di `src/theme.ts` dan `src/palet.ts`. Pilih warna lewat `PALET` di `scenes.tsx` (`krem`, `songke`, `lingko`).
- Teks harus berada di area aman (konstanta `AMAN` di `theme.ts`) agar tidak tertutup tombol TikTok, Reels, dan Shorts.
- Tirai penutup hanya dinyalakan bila diminta (`PENUTUP.tirai`).

Perintah penting (dari `KONTEN/REMOTION/renungan/`):

```
npm install
npm run dev                  # buka Remotion Studio
npm run lint                 # periksa kode dan tipe

# render jadi langsung ke folder output
npx remotion render Renungan ../../OUTPUT-REMOTION/nama-video.mp4
npx remotion still Renungan ../../OUTPUT-REMOTION/nama-gambar.png --frame=30

# transkrip per kata
node transkrip.mjs public/nama-video.mp4
```

Catatan lisensi: Remotion gratis untuk individu dan perusahaan kecil. Ia bukan sumber terbuka murni. Jangan menganggapnya begitu.

---

## 4. Perintah FFmpeg yang sering dipakai

```
# potong dari detik 10 selama 30 detik (tanpa encode ulang)
ffmpeg -ss 10 -i masuk.mp4 -t 30 -c copy keluar.mp4

# ubah ukuran ke 1080x1920
ffmpeg -i masuk.mp4 -vf "scale=1080:1920" keluar.mp4

# ambil audio saja
ffmpeg -i masuk.mp4 -vn -c:a copy audio.m4a

# gabung banyak klip (daftar.txt berisi: file 'a.mp4' per baris)
ffmpeg -f concat -safe 0 -i daftar.txt -c copy gabung.mp4
```

---

## 5. Aturan kerja agen

1. **Baca kode yang ada dulu** sebelum mengubah atau berasumsi. Baca juga `REMOTION/CATATAN.md`.
2. **Tanyakan dan tunggu persetujuan** sebelum memasukkan nama merek, tagline, label seri, ayat, atau teks identitas apa pun ke dalam video, desain, atau kartu penutup.
3. Teks di video hanya yang diminta. Jangan menambah teks sendiri.
4. Tanyakan dulu sebelum memasang paket baru (`npm install ...`).
5. Setelah mengubah kode, jalankan `npm run lint`, lalu laporkan hasilnya singkat.
6. Jangan mengubah berkas di luar `REMOTION/renungan/` dan `OUTPUT-REMOTION/` kecuali diminta.
7. Jangan menghapus atau menimpa video di `OUTPUT-REMOTION/` tanpa diminta. Beri nama baru untuk versi baru.
8. Jangan memakai wajah orang sungguhan dalam gambar buatan.
9. Satu tugas dikerjakan satu asisten pada satu waktu. Jangan menghapus atau menulis ulang pekerjaan asisten lain tanpa persetujuan.
10. Setiap selesai: sebutkan **berkas mana yang berubah** dan **perintah untuk melihat hasilnya**, lalu tambahkan catatan di `REMOTION/CATATAN.md` (tanggal, nama asisten, yang diubah, yang belum selesai).

---

## 6. Contoh perintah yang bisa langsung diketik di VS Code

**Membuat animasi**
- `Buat video renungan dari audio public/nama.mp4 dengan palet songke. Jalankan transkrip dulu.`
- `Buat animasi pembuka: judul naik dari bawah, garis aksen memanjang di bawahnya. Tanyakan dulu teks dan warnanya.`
- `Nyalakan tirai penutup di akhir video. Jangan tambah tulisan sebelum saya setujui.`

**Memakai foto**
- `Pakai public/foto1.png sebagai latar adegan 2, perlahan diperbesar selama 8 detik.`

**Merender**
- `Render komposisi Renungan ke OUTPUT-REMOTION/judul.mp4 dan beri tahu ukuran berkasnya.`
- `Render satu gambar diam dari komposisi Renungan pada detik ke-3.`

**FFmpeg**
- `Potong OUTPUT-REMOTION/judul.mp4 dari detik 5 sampai 20 dan simpan sebagai potongan.mp4.`

**Merapikan**
- `Jelaskan struktur proyek renungan/ ini dalam lima baris.`
- `Periksa kesalahan tipe dan perbaiki yang aman.`

---

## 7. Persiapan sekali jalan

1. Pasang **Node.js LTS** (`node -v` untuk cek).
2. Pasang **FFmpeg** (`ffmpeg -version` untuk cek).
3. Pasang **GIMP** dan **Shotcut** atau **Kdenlive** dari situs resminya.
4. Dari `KONTEN/REMOTION/renungan/`, jalankan `npm install`.
5. Buka folder `KONTEN/` di VS Code (**File → Open Folder**).
