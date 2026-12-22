# Renungan Production Pipeline

## ALUR BAKU (berlaku; mengalahkan semua bagian lain di dokumen ini)

Alur ini diambil dari episode yang berhasil (Piring, Pintu, Tombol hapus, Rem, Cabut label, Santo Yosef). Jangan merancang alur baru. Yang boleh bervariasi hanya isi gerak: transisi bertema cerita, gerak SVG, efek kata, kamera menembus benda, klip Flow. Brand tetap.

1. **Mode DIRECTED langsung.** Arahan singkat Romo cukup (templat, ukuran, konsep). Tanpa dialog tiga konsep dan tanpa menunggu pilihan, kecuali Romo memintanya. Mode teks mengikuti arahan Romo per episode.
2. **Claude Code mengerjakan semua tahap**: 1, 1B, 2, manifest, visual.md, cek, serah, komposisi, render, QC, tahap 4 sampai 6. Catat pelaksana dengan `pipeline/pelaksana.mjs ID TAHAP "Claude Code"`.
3. **Codex dan Antigravity hanya menggambar.** Codex membuat PNG transparan, Antigravity membuat SVG (viewBox 1000x1000, ID gerak, tanpa teks, skrip atau bitmap). Mereka tidak menyusun storyboard, manifest atau serah, dan tidak mendapat prompt giliran pipeline. Semua permintaan gambar ditulis di `handoff/GAMBAR-CODEX-ANTIGRAVITY.md`: Blok A untuk Codex (lembar tokoh dan sekitar 10 PNG), Blok B untuk Antigravity (5 sampai 9 SVG).
4. **Urutan.** Tahap 1, 1B, 2, lalu tulis GAMBAR-CODEX-ANTIGRAVITY.md. Setelah PNG dan SVG tiba, Claude Code mengisi manifest dan visual.md lalu serah tahap 3. Siapkan 5 gambar hijau 1080x1920 (#00B140) di `OUTPUT-REMOTION/flow-NAMA/` beserta `prompt-flow.txt`. Romo membuat 5 klip di Google Flow. Klip disalin ke `kartun/sekali/NN.mp4` (NN = nomor adegan). Lalu render Tokoh Hidup: `node REMOTION/renungan/tokoh-hidup.mjs ID --rev th-r01 --render`.
5. **Tahap 4, 5, 6** oleh Claude Code (pratinjau, tinjauan, QC dan kredit). Final disalin ke `OUTPUT-REMOTION/SIAP POSTING/NAMA-final.mp4` (COPYFILE_EXCL). Folder SUDAH POSTING diisi Romo.
6. **Setiap prompt yang harus Romo salin ditampilkan utuh di chat dalam blok kode**, bukan hanya ditautkan ke berkas.
7. **Setiap tahap selesai dicatat di akhir `REMOTION/CATATAN.md`**: tanggal, pelaksana, hasil, batas uji.
8. Berkas yang sudah diserahkan terkunci hash. Jangan diubah. Revisi ditaruh di berkas berakhiran `-revisi` dan dijelaskan di BACA-DULU.md. Jangan memalsukan bukti serah.
9. SFX lembut -38 LUFS, tidak dinaikkan. Pelita baku tidak diubah. Tokoh Hidup belum ditawarkan sebagai baku sebelum Romo menyetujui.
10. Jangan mengirim bahan ke layanan luar atau menerbitkan tanpa arahan Romo. Laporkan jujur apa yang belum diuji (audio belum didengar, gerak penuh belum ditonton).

Bagian di bawah ini adalah rujukan teknis perintah. Bila ada yang bertentangan dengan alur baku di atas (CONSULT, tiga konsep, tabel giliran Codex/Antigravity, KINETIC selektif wajib), alur baku yang berlaku.

## Tipografi per episode

Untuk memilih teks sejak awal gunakan salah satu contoh dari KONTEN. Perintah ini memanggil pipeline.mjs mulai dan mencatat TEKS di brief/arah.json. Opsi format, audio, JSON dan mode kreatif tetap berlaku. Tanpa opsi teks gunakan perintah mulai biasa.

    node REMOTION/renungan/pipeline/teks.mjs --teks=KINETIC --format=9:16
    node REMOTION/renungan/pipeline/teks.mjs --teks=NONE --mode=AUTO
    node REMOTION/renungan/pipeline/teks.mjs --teks=CUSTOM "--arahan=Hanya pertanyaan akhir, huruf gading tanpa gerak"

Pilihan teks mengikuti arahan Romo dan tetap DIRECTED. Tujuh pilihan dan cara menguji tercantum di KREATIF.md.

Tanpa arahan teks, pakai caption biasa dengan efek kata pada titik balik seperti episode terakhir. KINETIC selektif hanya bila Romo memintanya. Preferensi per episode diutamakan.

## Dashboard dan perpindahan giliran

Katakan **“Tampilkan dashboard renungan aktif”** atau jalankan dari KONTEN

    node REMOTION/renungan/pipeline.mjs dashboard
    node REMOTION/renungan/pipeline.mjs dashboard ID

Untuk beberapa episode gunakan status lalu pilih ID. Dashboard memeriksa bukti dan menampilkan giliran terkini di terminal. Setiap serah dan pilih menyimpan salinan laporan saat itu di handoff/laporan-N.md. Prompt gambar untuk Codex dan Antigravity ditampilkan utuh di chat. Sesudah tahap 6 tampilkan hasil lokal tanpa mengirim ke aplikasi lain. Kolom penanggung jawab di dashboard memakai pembagian lama; pelaksana sebenarnya Claude Code. Catatan serah menyebut pelaksana aktual dan batas pemeriksaan. Setelah tiap serah, jalankan sesudah serah `node REMOTION/renungan/pipeline/pelaksana.mjs ID TAHAP "Claude Code"`; nama itu tersimpan di handoff dan tampil di dashboard.

## Memilih gaya dan ukuran

Ikuti [panduan kreatif](KREATIF.md). Tahap 1B dikerjakan Claude Code langsung dari arahan Romo, lalu dicatat dengan pilih ID "keputusan". [Prompt konsultasi](SARAN-AI.md) dan saran luar opsional, hanya bila Romo memintanya.

| Katakan kepada asisten | Opsi setelah mulai |
|---|---|
| Mulai renungan baru | DIRECTED, 9:16 |
| Pilihkan sendiri konsep, semua format | --mode=AUTO --format=semua |
| Kartun hangat sinematik, lebar saja | --format=16:9 "--arahan=Kartun hangat sinematik" |
| Tawarkan tiga konsep Manggarai, vertikal dan persegi | --mode=CONSULT --format=9:16,1:1 "--arahan=Lingkungan Manggarai" |
| Hanya bayangan dan lilin, tanpa musik | --mode=CUSTOM "--arahan=Hanya bayangan dan lilin, tanpa musik" |
| Ukuran khusus | --format=1920x800 |

Ukuran pertama adalah utama. Pilihan semua mencakup 9:16, 16:9, 1:1 dan 4:5. Gunakan koma tanpa spasi dalam satu argumen. AUTO memakai pilih ID --otomatis "konsep terpilih dan alasan". Jangan menyamakan AUTO dengan izin menerbitkan. Mode dan ukuran berlaku satu episode. CLI menyusun data, memeriksa hasil dan mencatat keputusan. Asisten melakukan interpretasi, menulis konsep dan merender per ukuran.

## Pemakaian sehari-hari

Letakkan satu audio di [PROJECTS/MASUK](PROJECTS/MASUK/). Bila tersedia, beri JSON nama dasar yang sama. Anda juga bisa memberikan jalur audio dan JSON langsung dalam percakapan. Gunakan rekaman narasi terpisah bila ada.

| Tahap | Katakan kepada asisten | Hasil (pelaksana: Claude Code; Codex dan Antigravity hanya gambar) |
| --- | --- | --- |
| 1 | **Mulai renungan baru.** | Master suara, peta ducking, waktu kata dan catatan |
| 1B | **Pilih B dengan akhir A.** | Konsep, prompt siap salin dan keputusan kreatif |
| 2 | **Lanjutkan renungan aktif.** | Storyboard dan arah kreatif |
| 3 (gambar dari Codex dan Antigravity) | **Lanjutkan renungan aktif.** | Visual, lapisan dan manifest |
| 4 | **Lanjutkan renungan aktif.** | Komposisi dan pratinjau |
| 5 | **Lanjutkan renungan aktif.** | Evaluasi bertimestamp |
| 6 | **Lanjutkan renungan aktif.** | Master, QC dan kredit |

Sebut ID bila beberapa episode aktif. Contoh “Lanjutkan damai-12ab34cd”. Pipeline tidak membuka aplikasi lain atau mengirim data. Codex dan Antigravity hanya menerima Blok A dan B dari GAMBAR-CODEX-ANTIGRAVITY.md dan mengembalikan gambar. Claude Code menyimpan hasilnya, menjalankan pemeriksaan dan serah terima, dan mencatat batas evaluasi (tinjauan tahap 5 bukan evaluasi independen).

## Petunjuk asisten

Baca AGENTS.md di KONTEN dan REMOTION. Periksa git status serta HANDOFF. Dari KONTEN gunakan perintah berikut. Jalur relatif mengikuti folder kerja pemanggil. Jalankan perintah npm dari REMOTION/renungan.

    node REMOTION/renungan/pipeline.mjs mulai
    node REMOTION/renungan/pipeline.mjs mulai "D:/contoh/damai.m4a" "D:/contoh/damai.json"
    node REMOTION/renungan/pipeline.mjs status
    node REMOTION/renungan/pipeline.mjs lanjut
    node REMOTION/renungan/pipeline.mjs lanjut ID
    node REMOTION/renungan/pipeline.mjs cek ID
    node REMOTION/renungan/pipeline.mjs serah ID 1 "Codex memeriksa sambungan dan nama. Catatan ada di audio/catatan.md."

Ganti ID dan nomor tahap dengan nilai nyata. lanjut menampilkan prompt saat ini. cek memeriksa struktur keluaran. serah mengulangi cek dan menulis bukti tahap baru termasuk hash. Gunakan catatan aktual. Selalu ikuti brief/MASTER-PROMPT.md dan brief/QUALITY-STANDARD.md milik episode. Beri tahu pengguna asisten berikutnya dan ID. Claude Code memegang semua tahap. Gunakan REMOTION/HANDOFF.md bila Codex atau Antigravity sedang mengerjakan gambar. Bukti tidak dapat menilai mutu artistik dan tidak menggantikan ulasan.

## Pilihan saat memulai

- mulai tanpa jalur mencari satu rekaman baru di MASUK. JSON senama didahulukan. Jika tidak ada pasangan, satu JSON baru di kotak masuk dapat dipakai, maka periksa judul dan kesesuaian. Gunakan --tanpa-json untuk sengaja melewatkannya. Untuk nama berbeda, JSON berekstensi .txt atau banyak kandidat, sebut jalur eksplisit.
- --lebar memilih 1920 × 1080. --sinkron mempertahankan durasi asli. --siapkan hanya membuat proyek. Untuk menandai edit manual sesuai REMOTION/renungan/SUARA-ROMO.md, gunakan --siapkan lalu tambahkan input/edit.json sebelum menjalankan perintah audio ID.
- --baru dengan jalur audio eksplisit membuat revisi terpisah, termasuk saat sumber sama. Jangan menimpa episode lama. Gunakan perintah audio ID untuk meneruskan pemrosesan terhenti. Bila ada berkas parsial atau perubahan pada sumber yang sudah diproses, gunakan revisi baru.
- --uji mengarahkan proyek ke REMOTION/renungan/out/uji-produksi. Gunakan opsi yang sama pada perintah lanjutan uji. Jangan kirim hasil uji ke folder produksi.
- Membutuhkan Node.js, FFmpeg, FFprobe, dependensi Remotion, whisper.cpp/main.exe serta ggml-medium.bin di REMOTION/renungan/whisper.cpp. Gunakan rekaman bahasa Indonesia. Analisis berjalan lokal.
- JSON Motion AI adalah data opsional. Daftar scenes, adegan atau larik diperiksa. Awalan startMs/endMs, start_ms/end_ms atau dariMs/sampaiMs memakai milidetik asli. Angka yang tidak jelas dan ID kata perlu dipetakan ulang secara editorial. Jika sintaks JSON rusak, simpan sumber utuh dan buat salinan koreksi atau lanjutkan dengan --tanpa-json. Jangan menebak satuan.

## Struktur dan perlindungan

PROJECTS/ID memuat proyek.json, MULAI.md, input, brief, audio, transcript, storyboard, assets, preview, review, final, lab serta handoff. Input dan panduan disalin. Hash pustaka dan hasil serah terima diperiksa sebelum melanjutkan. Bila berubah, teliti perbedaannya dan gunakan versi yang cocok atau revisi baru. Tidak ada pemulihan otomatis. Simpan cadangan PROJECTS/ID, REMOTION/renungan/src/produksi/ID dan public/produksi/ID beserta versi pustaka, aset dan dependensi yang dipakai. Bagian privat ini diabaikan Git. Hash hanya pendeteksi perubahan.

Tempatkan kode setiap revisi di folder sendiri. Contoh dari REMOTION/renungan, ganti ID dan r01 sesuai kebutuhan.

    node motion-check.mjs mulai ID-r01 src/produksi/ID/r01/entry.tsx src/produksi/ID/r01/Adegan.tsx
    npx remotion render src/produksi/ID/r01/entry.tsx Episode out/ID/preview-r01.mp4 --concurrency=4
    node motion-check.mjs cek ID-r01

Konfigurasi Remotion mengizinkan penimpaan, jadi pastikan nama render baru. Contoh penyalinan eksklusif dari renungan setelah lolos uji.

    node -e "const f=require('node:fs'); f.copyFileSync('../../PROJECTS/ID/final/video.mp4','../../OUTPUT-REMOTION/ID.mp4',f.constants.COPYFILE_EXCL)"

## Inovasi

Katakan **“Uji gaya baru [uraian] pada cuplikan ini. Pertahankan versi stabil.”** Lihat [alur inovasi](INOVASI/README.md). Penambahan pustaka dan pembaruan master berlaku bagi episode berikutnya. Pipeline tidak melakukan pembaruan otomatis atau pencarian tren terjadwal.

## Dua templat editing baku

### Lukisan Hidup

Untuk episode dengan gambar diam bergaya lukisan, tahap 4 memakai templat ini: `node REMOTION/renungan/lukisan-hidup.mjs ID --render`. Cara pakai, aturan SFX lembut dan batasnya ada di `REMOTION/renungan/src/templat/lukisan-hidup/README.md`. Acuan: episode tumbuh-di-tempat-yang-salah-34f9a5ad.

### Coret Lincah

Untuk episode tanpa gambar lukisan per adegan (stickman Ceko, benda cerita SVG, teks kinetik), tahap 4 memakai: `node REMOTION/renungan/coret-lincah.mjs ID --render`. Hanya butuh keluaran tahap 1. Cara pakai dan aturan ada di `REMOTION/renungan/src/templat/coret-lincah/README.md`. Acuan: render cl-r01 episode tumbuh-di-tempat-yang-salah-34f9a5ad.

Satu episode satu templat. SFX kedua templat sama lembutnya (-38 LUFS) dan tidak dinaikkan.
