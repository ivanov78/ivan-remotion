# Motion Library v1 • Kerja bersama

Berlaku di REMOTION/renungan. Baca [AGENTS](AGENTS.md), [catatan terakhir](CATATAN.md), [serah terima](HANDOFF.md), [arah visual](ART-DIRECTION.md) dan [katalog](COMPONENTS.md). Ikuti pengarahan pengguna. Jika ada batasan khusus proyek, ikuti AGENTS.md dan petunjuk folder KONTEN.

## Pembagian peran awal

| Asisten | Hasil yang diserahkan | Batas kerja |
| --- | --- | --- |
| Claude AI | Storyboard berisi waktu, kata pemicu, emosi, sketsa SVG berlapis | Pisahkan mata, lengan, benda dan latar. Tandai pusat sendi dalam koordinat SVG. |
| Antigravity | Eksperimen terpisah dalam src/experiments/nama-tugas/ beserta cuplikan | Bandingkan dua pilihan pada waktu dan teks yang sama. Gunakan satu file per varian. |
| Codex | Komponen bersama, sinkronisasi, integrasi Root.tsx, audio dan hasil uji | Ambil varian terpilih. Periksa komposisi lama. Laporkan berkas dan risiko. |

Satu orang atau AI boleh menjalankan beberapa peran berturut-turut. Jika asisten hanya bisa membaca chat, kirim isi entri HANDOFF yang relevan dan minta hasil dalam bentuk spesifikasi atau potongan kode. Tidak ada sinkronisasi otomatis antar-aplikasi.

## Satu putaran kerja

1. Dari renungan, jalankan `git status --short`. Baca perubahan lokal dan file tujuan. Tulis pemilik, nama tugas unik, berkas dan status di HANDOFF. Baca ulang sebelum menulis. Satu tugas dan satu berkas hanya dipegang satu asisten pada suatu waktu. Kerja paralel terbatas pada tugas terpisah. Serahkan integrasi bersama ke satu pemilik.
2. Cari komponen di katalog. Mulai pemeriksaan dengan daftar jalur persis yang boleh berubah, termasuk file baru. Contoh untuk satu eksperimen berikut memakai nama yang harus diganti pada tugas berikutnya.

       node motion-check.mjs mulai lilin-a src/experiments/lilin-a/Api.tsx

3. Buat eksperimen terpisah. Jangan menimpa aset, render, transkrip atau perubahan lokal milik pihak lain. Untuk mengubah perilaku yang sudah dipakai, buat opsi dengan perilaku lama sebagai bawaan atau ekspor versi baru. Cari semua pemakai sebelum mengubah API. Jangan format seluruh proyek.
4. Uji dan periksa perubahan. Simpan hasil dengan nama unik karena Remotion di proyek ini diatur untuk menimpa nama output yang sama.

       npm run lint
       node motion-check.mjs cek lilin-a
       git diff --check
       git status --short
       npm run dev

   Buka MotionDemo di Studio untuk melihat contoh v1. Uji komponen baru di komposisi percobaan. Untuk render demo gunakan nama keluaran yang belum ada.

       npx remotion render MotionDemo out/demo-lilin-a.mp4
       npx remotion still MotionDemo out/detail-lilin-a.png --frame=186

5. Periksa bingkai awal, tengah, akhir serta satu bingkai di kedua sisi transisi. Bila menyentuh komponen yang sudah dipakai, render bingkai pemakai sebelum dan sesudah dengan pengaturan sama. Bandingkan dengan Get-FileHash dan periksa visual jika berbeda. Periksa sinkronisasi pada suara final.
6. Jika perubahan di luar daftar muncul, periksa dengan pemilik dan pisahkan pekerjaan. Jangan melakukan reset, restore, clean, atau menyalin seluruh folder dari cadangan. Catat hasil, kekurangan dan pemilik selanjutnya di HANDOFF. Tambah entri CATATAN. Perbarui katalog bila ada ekspor baru.

## Batas pemeriksaan

motion-check.mjs menyimpan SHA-256 lokal di out/motion-check. Pemeriksaan mencakup src, package.json, package-lock.json, remotion.config.ts dan tsconfig.json. Ia melaporkan file baru, berubah atau hilang di luar daftar dengan kode keluar 1, termasuk pekerjaan paralel yang sah. Tidak mengunci, mencadangkan atau memulihkan file. Periksa public, skrip, dokumen dan output secara terpisah. Gunakan nama tugas baru untuk putaran baru. File yang belum dilacak Git tidak terlihat di git diff.
