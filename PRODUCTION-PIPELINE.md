# Renungan Production Pipeline

## Tipografi per episode

Untuk memilih teks sejak awal gunakan salah satu contoh dari KONTEN. Perintah ini memanggil pipeline.mjs mulai dan mencatat TEKS di brief/arah.json. Opsi format, audio, JSON dan mode kreatif tetap berlaku. Tanpa opsi teks gunakan perintah mulai biasa.

    node REMOTION/renungan/pipeline/teks.mjs --teks=KINETIC --format=9:16
    node REMOTION/renungan/pipeline/teks.mjs --teks=NONE --mode=AUTO
    node REMOTION/renungan/pipeline/teks.mjs --teks=CUSTOM "--arahan=Hanya pertanyaan akhir, huruf gading tanpa gerak"

Pilihan teks saja tetap memakai CONSULT. Tambahan arahan gaya mengikuti aturan DIRECTED kecuali mode disebut eksplisit. Tujuh pilihan dan cara menguji tercantum di KREATIF.md.

Untuk renungan baru, konsultasi mengusulkan caption hook melalui KINETIC selektif. Dari analisis audio sampai QC, ikuti bagian “Caption hook untuk renungan baru” di KREATIF.md. Simpan teks dan waktu yang disetujui bersama pilihan kreatif. Preferensi per episode tetap diutamakan.

## Dashboard dan perpindahan giliran

Katakan **“Tampilkan dashboard renungan aktif”** atau jalankan dari KONTEN

    node REMOTION/renungan/pipeline.mjs dashboard
    node REMOTION/renungan/pipeline.mjs dashboard ID

Untuk beberapa episode gunakan status lalu pilih ID. Dashboard memeriksa bukti dan menampilkan giliran terkini di terminal. Setiap serah dan pilih menyimpan salinan laporan saat itu di handoff/laporan-N.md. Salin hanya blok prompt ke chat penerima yang punya akses KONTEN. Sesudah tahap 1 Codex tetap menangani 1B. Dalam CONSULT sesudah konsep.json tersedia, tampilkan dashboard dan tunggu pengguna. Sesudah tahap 6 tampilkan hasil lokal tanpa mengirim ke aplikasi lain. Kolom penanggung jawab menunjukkan pembagian peran standar. Catatan serah menyebut pelaksana aktual dan batas pemeriksaan. Bila pelaksananya berbeda dari peran standar, jalankan sesudah serah `node REMOTION/renungan/pipeline/pelaksana.mjs ID TAHAP "Claude Code"`; nama itu tersimpan di handoff dan tampil di dashboard.

## Memilih gaya dan ukuran

Ikuti [panduan kreatif](KREATIF.md). Tahap 1B bagian dari giliran Codex. Sesudah serah 1, Codex langsung menggunakan [prompt konsultasi](SARAN-AI.md) yang sudah terisi di consultation/PROMPT-SARAN-AI.md. Dalam CONSULT tunggu pilihan pengguna sebelum menyerahkan ke Claude. Untuk menjeda dan membuka lagi gunakan lanjut ID. Pilih sekali dengan pilih ID "keputusan". Saran luar opsional.

| Katakan kepada asisten | Opsi setelah mulai |
|---|---|
| Mulai renungan baru | CONSULT, hanya 9:16 |
| Pilihkan sendiri konsep, semua format | --mode=AUTO --format=semua |
| Kartun hangat sinematik, lebar saja | --format=16:9 "--arahan=Kartun hangat sinematik" |
| Tawarkan tiga konsep Manggarai, vertikal dan persegi | --mode=CONSULT --format=9:16,1:1 "--arahan=Lingkungan Manggarai" |
| Hanya bayangan dan lilin, tanpa musik | --mode=CUSTOM "--arahan=Hanya bayangan dan lilin, tanpa musik" |
| Ukuran khusus | --format=1920x800 |

Ukuran pertama adalah utama. Pilihan semua mencakup 9:16, 16:9, 1:1 dan 4:5. Gunakan koma tanpa spasi dalam satu argumen. AUTO memakai pilih ID --otomatis "konsep terpilih dan alasan". Jangan menyamakan AUTO dengan izin menerbitkan. Mode dan ukuran berlaku satu episode. CLI menyusun data, memeriksa hasil dan mencatat keputusan. Asisten melakukan interpretasi, menulis konsep dan merender per ukuran.

## Pemakaian sehari-hari

Letakkan satu audio di [PROJECTS/MASUK](PROJECTS/MASUK/). Bila tersedia, beri JSON nama dasar yang sama. Anda juga bisa memberikan jalur audio dan JSON langsung dalam percakapan. Gunakan rekaman narasi terpisah bila ada.

| Giliran | Katakan kepada asisten | Hasil |
| --- | --- | --- |
| 1 · Codex | **Mulai renungan baru.** | Master suara, peta ducking, waktu kata dan catatan |
| 1B · Codex | **Pilih B dengan akhir A.** | Konsep, prompt siap salin dan keputusan kreatif |
| 2 · Claude AI | **Lanjutkan renungan aktif.** | Storyboard dan arah kreatif |
| 3 · Antigravity | **Lanjutkan renungan aktif.** | Visual, lapisan dan manifest |
| 4 · Codex | **Lanjutkan renungan aktif.** | Komposisi dan pratinjau |
| 5 · Claude AI | **Lanjutkan renungan aktif.** | Evaluasi bertimestamp |
| 6 · Codex | **Lanjutkan renungan aktif.** | Master, QC dan kredit |

Sebut ID bila beberapa episode aktif. Contoh “Lanjutkan damai-12ab34cd”. Tiga aplikasi berbagi berkas jika masing-masing memiliki akses ke folder KONTEN. Pipeline tidak membuka aplikasi lain atau mengirim data. Untuk asisten tanpa akses berkas, berikan brief dan materi yang relevan melalui saluran yang Anda pilih. Asisten lokal dapat menyimpan jawaban yang diterima serta menjalankan pemeriksaan dan serah terima. Catat siapa yang benar-benar bekerja. Untuk bekerja di satu aplikasi saja, minta asisten yang sama menjalankan peran berurutan dan mencatat batas evaluasi independen.

## Petunjuk asisten

Baca AGENTS.md di KONTEN dan REMOTION. Periksa git status serta HANDOFF. Dari KONTEN gunakan perintah berikut. Jalur relatif mengikuti folder kerja pemanggil. Jalankan perintah npm dari REMOTION/renungan.

    node REMOTION/renungan/pipeline.mjs mulai
    node REMOTION/renungan/pipeline.mjs mulai "D:/contoh/damai.m4a" "D:/contoh/damai.json"
    node REMOTION/renungan/pipeline.mjs status
    node REMOTION/renungan/pipeline.mjs lanjut
    node REMOTION/renungan/pipeline.mjs lanjut ID
    node REMOTION/renungan/pipeline.mjs cek ID
    node REMOTION/renungan/pipeline.mjs serah ID 1 "Codex memeriksa sambungan dan nama. Catatan ada di audio/catatan.md."

Ganti ID dan nomor tahap dengan nilai nyata. lanjut menampilkan prompt saat ini. cek memeriksa struktur keluaran. serah mengulangi cek dan menulis bukti tahap baru termasuk hash. Gunakan catatan aktual. Selalu ikuti brief/MASTER-PROMPT.md dan brief/QUALITY-STANDARD.md milik episode. Beri tahu pengguna asisten berikutnya dan ID. Satu tahap dipegang satu asisten. Gunakan REMOTION/HANDOFF.md untuk menandai pemilik sebelum bekerja. Bukti tidak dapat menilai mutu artistik dan tidak menggantikan ulasan.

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
