# Templat baku 4: "Talking Head Kartu"

Disetujui Romo 2026-12-23 (episode FB Pro). Untuk video yang sumbernya Romo bicara ke kamera: Romo tetap besar penuh layar, bergantian dengan kartu carousel (dirancang di kode) dan ilustrasi PNG/SVG, caption Impact dengan kata kunci kotak kuning, SFX lembut. Tanpa jendela kecil, tanpa pemisahan latar, tanpa klip Flow.

**Kapan dipilih:** hanya bila ada rekaman wajah Romo bicara ke kamera. Bila sumbernya hanya suara tanpa wajah Romo, pakai Lukisan Hidup (gambar lukisan), Coret Lincah (stickman dan teks kinetik) atau Tokoh Hidup (masih uji), bukan templat ini.

Rujukan kode (jangan diubah; salin untuk episode baru): `rujukan-fp-r01/` di folder ini (Episode.tsx, entry.tsx, fp.mjs, serta kata.json dan cues.json contoh). Salinan kerjanya ada di `src/produksi/fb-pro/fp-r01/` tetapi folder produksi diabaikan git, jadi folder rujukan inilah yang tersimpan. Saat menyalin ke episode baru, ganti jalur `src/produksi/fb-pro/fp-r01` dan nama folder `fb-pro` di fp.mjs, serta DUR_MS, OFF, KARTU dan ILUS. Hasil rujukan: OUTPUT-REMOTION/SIAP POSTING/fb-pro-final.mp4.

## Alur (Claude Code semua tahap; Codex hanya PNG, Antigravity hanya SVG)
1. **Potong awal dan akhir.** Cari jeda dengan `ffmpeg -af silencedetect=n=-35dB:d=0.7` dan lihat bingkai awal/akhir. Potong sekitar 0,3 detik sebelum kata pertama dan 0,5 detik sesudah kata terakhir, sebelum Romo meraih kamera. Simpan ke berkas baru `NAMA-potong.mp4` (asli tidak diubah), re-encode crf 16, fade 0,15 detik di awal, 0,2 di akhir.
2. **Transkrip.** `node transkrip.mjs video.mp4 <berkas-sementara>.json` dari REMOTION/renungan, dengan berkas keluaran KEDUA agar src/transkrip.json bersama tidak tertimpa. Model medium di CPU sekitar 15 menit untuk 3,5 menit video: jalankan di latar. Lalu `node src/templat/talking-head-kartu/kata-dari-whisper.mjs masuk.json kata-asli.json DETIK_AKHIR`.
3. **Storyboard.** Sisipan kartu atau ilustrasi hanya di bagian isi yang punya hal konkret (definisi, kontras waktu, angka, daftar, tema "komunitas/teman"). Biarkan Romo penuh di pembuka, bagian pribadi dan emosional, dan penutup. Sekitar 40 persen durasi, tiap sisipan 4 sampai 14 detik, tiga poin muncul tepat saat kata kuncinya diucapkan (cari waktunya di kata-asli.json).
4. **Kartu** dirancang di Episode.tsx: kartu putih membulat, huruf Poppins, aksen biru/hijau/jingga, latar pastel berganti. Poin muncul satu per satu. Ukuran terkunci: kartu left 70, lebar 940, top 260, tinggi 1090; judul 100 sampai 120 px.
5. **Ilustrasi** ditulis di `handoff/GAMBAR-CODEX-ANTIGRAVITY.md` (Blok A PNG 1500x1500 transparan untuk Codex, Blok B SVG viewBox 1000 dengan ID gerak untuk Antigravity). Gaya: flat hangat, kontur #2F3A4C, pastel, tanpa teks atau logo. Tampil 1080x1080 di tengah, label pil putih di bawahnya.
6. **fp.mjs** (salin dan ganti ID/jadwal): `siapkan` (salin video, bangun kata.json dan cues.json; gambar yang belum ada dilewati), `still FRAME...` (periksa bingkai, skala 0,5), `render` (satu proses; log ke berkas), `sfx` (campur SFX). Perhatikan: kata awal digeser ke onset suara nyata, DUR_MS dan OFF di Episode.tsx harus sama dengan potongan.
7. **SFX**: bunyi "sapuan" saat tiap sisipan masuk dan keluar (offset -120 ms), satu bunyi bila dua sisipan bersambung. Level -38 LUFS, lowpass 4,5 kHz, tidak dinaikkan.
8. **Periksa dan serah.** Koreksi salah dengar Whisper (daftar FIX di Episode.tsx: Tuhan Yesus, Meta, dolar, kreator, ekstrem, berselancar, dll.), buang kata halusinasi di akhir, lihat bingkai awal, tengah dan akhir. Kirim draf ke OUTPUT-REMOTION/NAMA/ untuk Romo, baru setelah disetujui salin ke SIAP POSTING/NAMA-final.mp4 (cp -n, jangan menimpa). Catat di CATATAN.md.

## Jebakan yang sudah dialami
- Whisper mencatat kata pertama terlalu dini dan menambah ucapan palsu di keheningan akhir.
- Kata yang tidak jelas (mis. "saya sangka") jangan diubah diam-diam: tanyakan Romo.
- Jangan membuat Romo mengecil atau memasang UI buatan di atas Romo (ditolak di bm-r01). Sisipan menutup layar penuh sementara suara Romo jalan terus.

## Rujukan kedua: `rujukan-dm-r01/` (Dashboard merah, 2026-12-27)
Contoh pil teks di atas kepala saat Romo memegang benda, zoom berganti per kalimat, kartu penutup Ivanovich, serta potong dan perbesar video sumber di `dm.mjs siapkan`. Untuk suara berderau: ffmpeg `arnndn` (model `bd.rnnn` dari GregorR/rnnoise-models, mix 0,92) sebelum EQ, kompresor dan loudnorm; `alimiter` pakai `level=disabled`.
